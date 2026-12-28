"""Build the data files behind the hero ridgelines and the bearing case study.

Everything here is measured, not decorative:
  * ridges   - Welch spectra of 26 one-second snapshots from NASA IMS test 2, bearing 1
  * audio    - half a second of the raw accelerometer signal behind each ridge (8-bit mu-law)
  * healthy  - the first of those half seconds as an outline, for the line in the footer
  * health   - the health index of the four failed bearings, from reports/health_index.csv
  * rul      - remaining-useful-life predictions, from reports/rul_predictions.csv
  * envelope - post-alarm envelope spectra, recomputed with the project's own bhm package

Usage (from the bearing-health-monitoring virtualenv, which provides numpy/scipy/pandas/bhm):
  python scripts/data/build_signal.py <bearing-project-folder> <portfolio-folder>
"""
from __future__ import annotations

import base64
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from scipy import signal

FS = 20_000
F_MAX = 6_500          # the energy above this is negligible for this bearing
POINTS = 240           # samples along each ridge
BEFORE, AFTER = 14, 12  # snapshots up to and including the alarm, then after it
AUDIO_SAMPLES = 10_000  # 0.5 s at 20 kHz
LIMIT = 1.0            # the health index is scaled so its alarm limit is 1

FAILED = {
    "T1-B3": "Inner race",
    "T1-B4": "Roller element",
    "T2-B1": "Outer race",
    "T3-B3": "Outer race",
}


def b64(a: np.ndarray) -> str:
    return base64.b64encode(np.asarray(a, dtype=np.uint8).tobytes()).decode()


def read_channel(folder: Path, t: pd.Timestamp, col: int) -> np.ndarray:
    path = folder / t.strftime("%Y.%m.%d.%H.%M.%S")
    x = pd.read_csv(path, sep=r"\s+", header=None, usecols=[col], engine="c", dtype=float)
    return x.to_numpy()[:, 0]


def mulaw(x: np.ndarray) -> np.ndarray:
    mu = 255.0
    y = np.sign(x) * np.log1p(mu * np.abs(np.clip(x, -1, 1))) / np.log1p(mu)
    return ((y + 1) / 2 * 255).round().astype(np.uint8)


def outline(ulaw: bytes, pairs: int = 400) -> dict:
    """Lowest and highest reading in each short window of the first recording, scaled to -1..1."""
    y = np.frombuffer(ulaw[:AUDIO_SAMPLES], dtype=np.uint8) / 255 * 2 - 1
    x = np.sign(y) * (256 ** np.abs(y) - 1) / 255
    lo, hi = x.reshape(pairs, -1).min(1), x.reshape(pairs, -1).max(1)
    top = max(np.abs(lo).max(), hi.max())
    return {"lo": [round(float(v / top), 3) for v in lo], "hi": [round(float(v / top), 3) for v in hi]}


def build_ridges(root: Path, hi: pd.DataFrame, alarm: pd.Timestamp) -> tuple[dict, bytes]:
    g = hi[hi.bearing_id == "T2-B1"].reset_index(drop=True)
    k = int((g.timestamp - alarm).abs().argmin())
    idx = np.r_[np.linspace(0, k, BEFORE), np.linspace(k, len(g) - 1, AFTER + 1)[1:]].round().astype(int)
    folder = root / "data/IMS/2nd_test"
    grid = np.linspace(0, F_MAX, POINTS)
    end = g.timestamp.iloc[-1]
    rows, frames, clips = [], [], []
    for i in idx:
        x = read_channel(folder, g.timestamp[i], 0)
        x = x - x.mean()
        f, p = signal.welch(x, fs=FS, nperseg=1024, noverlap=512)
        amp = np.sqrt(p)
        # Light smoothing (about 45 Hz) so single bins don't turn the ridge into needles.
        fine = np.interp(np.arange(0, F_MAX + 1, 5), f, amp)
        kernel = np.exp(-0.5 * (np.arange(-30, 31) * 5 / 45) ** 2)
        fine = np.convolve(fine, kernel / kernel.sum(), "same")
        rows.append(np.interp(grid, np.arange(0, F_MAX + 1, 5), fine))
        clips.append(x[2_000:2_000 + AUDIO_SAMPLES])
        frames.append({
            "t": g.timestamp[i].isoformat(),
            "day": round((g.timestamp[i] - g.timestamp[0]).total_seconds() / 86_400, 2),
            "left": round((end - g.timestamp[i]).total_seconds() / 86_400, 2),
            "rms": round(float(g.rms[i]), 3),
            "hi": round(float(g.hi[i]), 2),
        })
    z = np.array(rows) ** 0.6          # compressive scale, applied to every ridge alike
    z = (z / z.max() * 255).round()
    peak = max(np.abs(c).max() for c in clips)
    audio = np.concatenate([mulaw(c / peak) for c in clips]).tobytes()
    meta = {"points": POINTS, "fMax": F_MAX, "alarm": BEFORE - 1, "clip": AUDIO_SAMPLES, "rate": FS,
            "frames": frames, "z": b64(z)}
    return meta, audio


def build_health(hi: pd.DataFrame, results: dict, bins: int = 260) -> list[dict]:
    out = []
    alarms = {b["bearing_id"]: b for b in results["bearings"]}
    for bid, mode in FAILED.items():
        g = hi[hi.bearing_id == bid].reset_index(drop=True)
        t = (g.timestamp - g.timestamp[0]).dt.total_seconds() / 86_400
        end = float(t.iloc[-1])
        cut = np.minimum((t / end * bins).astype(int), bins - 1)
        m = g.hi.groupby(cut).median()
        a = pd.Timestamp(alarms[bid]["alarm_time"])
        ev = alarms[bid]["evidence"][alarms[bid]["identified_mode"]]
        out.append({
            "id": bid, "mode": mode, "days": round(end, 2),
            "alarmDay": round((a - g.timestamp[0]).total_seconds() / 86_400, 2),
            "leadDays": round(alarms[bid]["lead_time_hours"] / 24, 1),
            "peakHz": ev["peak_hz"], "expectedHz": ev["expected_hz"], "ratio": ev["ratio"],
            "signature": ev["signature"],
            "bins": bins, "x": [int(i) for i in m.index],
            "y": [round(float(np.log10(max(v, 1e-3))), 3) for v in m],
        })
    return out


def build_rul(root: Path, points: int = 90) -> list[dict]:
    r = pd.read_csv(root / "reports/rul_predictions.csv")
    out = []
    for bid, g in r.groupby("bearing_id"):
        g = g.reset_index(drop=True)
        cut = pd.cut(g.hours_since_alarm, points, labels=False)
        m = g.groupby(cut)[["hours_since_alarm", "rul_hours", "pred_random_forest", "pred_baseline"]].median()
        out.append({"id": bid, "life": round(float(g.post_alarm_life[0]), 1),
                    "t": m.hours_since_alarm.round(1).tolist(), "truth": m.rul_hours.round(1).tolist(),
                    "forest": m.pred_random_forest.round(1).tolist(),
                    "naive": m.pred_baseline.round(1).tolist()})
    return out


def build_envelopes(root: Path, hi: pd.DataFrame, results: dict) -> list[dict]:
    from bhm.diagnostics import DIAGNOSIS_SNAPSHOTS, diagnose_fault_mode, diagnosis_rows
    from bhm.loader import discover_experiments, load_snapshot
    from bhm.config import EXPERIMENTS

    folders = discover_experiments(root / "data/IMS")
    alarms = {b["bearing_id"]: b for b in results["bearings"]}
    out = []
    for bid in FAILED:
        exp, bearing = int(bid[1]), int(bid[4])
        g = hi[hi.bearing_id == bid].reset_index(drop=True)
        rows = diagnosis_rows(g, pd.Timestamp(alarms[bid]["alarm_time"]), DIAGNOSIS_SNAPSHOTS)
        ch = EXPERIMENTS[exp].channels[bearing][0]
        sigs = [load_snapshot(folders[exp] / t.strftime("%Y.%m.%d.%H.%M.%S"))[:, ch] for t in rows.timestamp]
        d = diagnose_fault_mode(sigs)
        keep = d["freqs"] <= 500
        amp = d["amp"][keep]
        out.append({"id": bid, "mode": d["mode"], "fMax": 500, "n": int(keep.sum()),
                    "y": b64((amp / amp.max() * 255).round())})
        check = alarms[bid]["evidence"][d["mode"]]["ratio"]
        print(f"  {bid}: {d['mode']} (published ratio {check})")
    return out


def main() -> None:
    root, site = Path(sys.argv[1]), Path(sys.argv[2])
    hi = pd.read_csv(root / "reports/health_index.csv", parse_dates=["timestamp"])
    results = json.loads((root / "reports/results.json").read_text())
    alarm = pd.Timestamp(next(b["alarm_time"] for b in results["bearings"] if b["bearing_id"] == "T2-B1"))
    gen, pub = site / "src/data/generated", site / "public/data"

    ridges, audio = build_ridges(root, hi, alarm)
    (gen / "ridges.json").write_text(json.dumps(ridges, separators=(",", ":")))
    (pub / "bearing.ulaw").write_bytes(audio)
    (gen / "healthy.json").write_text(json.dumps(outline(audio), separators=(",", ":")))
    study = {"health": build_health(hi, results), "rul": build_rul(root),
             "envelope": build_envelopes(root, hi, results)}
    (gen / "bearing.json").write_text(json.dumps(study, separators=(",", ":")))
    for f in (gen / "ridges.json", gen / "bearing.json", pub / "bearing.ulaw"):
        print(f"{f.relative_to(site)}: {f.stat().st_size / 1024:.0f} KB")
    for fr in ridges["frames"][::5] + [ridges["frames"][ridges["alarm"]], ridges["frames"][-1]]:
        print("  ", fr)


if __name__ == "__main__":
    main()
