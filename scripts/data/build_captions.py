"""Run the trained caption model on a photo and save the word-by-word choices behind its caption.

Straight from the model: nothing is edited or cherry-picked.

Usage (from the caption project's virtualenv, which provides torch/torchvision):
  python scripts/data/build_captions.py <caption-project-folder> <photo> <output.json>
"""
from __future__ import annotations

import json
import os
import pickle
import sys
from pathlib import Path

import torch
from PIL import Image

BEAMS = 3  # same beam width as the project's predict.py


class PlainUnpickler(pickle.Unpickler):
    """The tokenizer is only dicts, strings and ints, so refuse anything else."""

    def find_class(self, module, name):
        raise pickle.UnpicklingError(f"unexpected {module}.{name}")


def main() -> None:
    project, photo, out = (Path(a).resolve() for a in sys.argv[1:4])
    sys.path.insert(0, str(project))
    os.chdir(out.parent)  # preprocessing.py creates a features/ folder on import
    before = set(Path.cwd().iterdir())
    from model import CaptionTransformer
    from preprocessing import get_resnet50_encoder, image_transform

    for p in set(Path.cwd().iterdir()) - before:
        if p.is_dir() and not any(p.iterdir()):
            p.rmdir()

    torch.set_num_threads(4)
    with open(project / "features/tokenizer.pkl", "rb") as f:
        tok = PlainUnpickler(f).load()
    w2i, i2w = tok["word2idx"], tok["idx2word"]
    start, end = w2i["startseq"], w2i["endseq"]
    model = CaptionTransformer(vocab_size=tok["vocab_size"], max_len=tok["max_len"], pad_idx=w2i["<pad>"])
    model.load_state_dict(torch.load(project / "models/best_model.pt", map_location="cpu", weights_only=True))
    model.eval()
    encoder = get_resnet50_encoder()

    @torch.no_grad()
    def features(image):
        return encoder(image_transform(image)[None]).flatten(1)

    @torch.no_grad()
    def step(feat, ids):
        return torch.log_softmax(model(feat, torch.tensor([ids]))[0][0, -1], -1)

    def beam(feat, prefix=None, k=BEAMS):
        seqs = [(prefix or [start], 0.0)]
        for _ in range(tok["max_len"]):
            cand = []
            for ids, s in seqs:
                if ids[-1] == end:
                    cand.append((ids, s))
                    continue
                lp, ix = step(feat, ids).topk(k)
                cand += [(ids + [j], s + p) for p, j in zip(lp.tolist(), ix.tolist())]
            seqs = sorted(cand, key=lambda c: c[1], reverse=True)[:k]
            if all(ids[-1] == end for ids, _ in seqs):
                break
        return seqs[0][0]

    def text(ids):
        return " ".join(i2w[i] for i in ids[1:] if i != end)

    full_feat = features(Image.open(photo).convert("RGB"))
    best = beam(full_feat)
    steps = []
    for n in range(1, len(best)):
        if best[n] == end:
            break
        p, ix = step(full_feat, best[:n]).exp().topk(5)
        chosen = best[n]
        alts = [{"w": "(end)" if j == end else i2w[j], "p": round(q, 3)} for q, j in zip(p.tolist(), ix.tolist())]
        for a, j in zip(alts, ix.tolist()):
            if j != chosen and j != end:
                a["then"] = text(beam(full_feat, best[:n] + [j]))
        steps.append({"w": i2w[chosen], "p": round(float(step(full_feat, best[:n]).exp()[chosen]), 3), "alts": alts})
    out.write_text(json.dumps({"sentence": text(best), "steps": steps}, separators=(",", ":")))
    print(text(best))


if __name__ == "__main__":
    main()
