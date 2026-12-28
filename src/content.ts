/**
 * Everything you are likely to edit lives in this file: links, copy, dates, skills.
 * Search for "EDIT" to find the places that still need something from you.
 */

/* ------------------------------------------------------------------ site */

export const site = {
  /**
   * The live address, with no trailing slash. Change it if you move to your own domain:
   * the canonical links, sharing image and sitemap are all built from it.
   */
  url: "https://sushilgupta01.github.io",
  title: "Sushil Kumar Gupta, software and machine learning",
  description:
    "Final-year computer science student at NIT Sikkim. I build machine learning, data and full-stack web software. See the bearing monitor, the photo captioner and the alumni portal.",
};

/* --------------------------------------------------------------- profile */

export const profile = {
  name: "Sushil Kumar Gupta",
  email: "sushilg508@gmail.com",
  github: "https://github.com/SushilGupta01",
  linkedin: "https://www.linkedin.com/in/sushil-kumar-gupta-ab0562322/",
  headline: ["I build software", "that pays attention."],
  intro:
    "Hi, I’m Sushil, a final-year computer science student at NIT Sikkim. I’ve built a tool that spots failing machine bearings, a model that writes captions for photos and, during an internship, a Snowflake app that prices quote requests.",
  focus: "Mostly machine learning, data engineering and full-stack web. I graduate in 2027.",
};

/** The first résumé is the one the "Download résumé" buttons use. */
export const resumes = [
  {
    label: "Data and machine learning",
    file: "/resume/Sushil-Kumar-Gupta-Data-ML.pdf",
  },
  {
    label: "Software and web",
    file: "/resume/Sushil-Kumar-Gupta-Software.pdf",
  },
] as const;

/* -------------------------------------------------------------- projects */

export interface Project {
  slug: string;
  name: string;
  summary: string;
  when: string;
  stack: string[];
  links: { label: string; href: string }[];
}

export const projects = {
  bearing: {
    slug: "bearing-health-monitoring",
    name: "Bearing Health Monitoring",
    summary: "Spots when a machine bearing is starting to fail, works out which part is damaged and estimates the time left.",
    when: "Nov to Dec 2026",
    stack: ["Python", "SciPy", "scikit-learn", "Pandas", "Bokeh"],
    links: [{ label: "Code", href: "https://github.com/SushilGupta01/bearing-health-monitoring" }],
  },
  captions: {
    slug: "image-caption-generator",
    name: "Image Caption Generator",
    summary: "Looks at a photo and writes a sentence about it.",
    when: "Feb to Apr 2026",
    stack: ["Python", "PyTorch", "ResNet50", "Transformers", "Flask"],
    links: [
      { label: "Live demo", href: "https://huggingface.co/spaces/Sushilg1/Multimodal-Image-Caption-Generator" },
      { label: "Code", href: "https://github.com/SushilGupta01/multimodal-image-caption-generator" },
    ],
  },
  alumnihub: {
    slug: "alumnihub",
    name: "AlumniHub",
    summary: "An alumni portal where the server decides what each person can see and change.",
    when: "Oct to Dec 2025",
    stack: ["React", "TypeScript", "Express", "Prisma", "PostgreSQL", "Docker"],
    /**
     * EDIT: this repository is the first version (JavaScript, MySQL). When the TypeScript and
     * PostgreSQL version is on GitHub, change the address and the label to "Code".
     */
    links: [
      { label: "First version (MySQL)", href: "https://github.com/SushilGupta01/Alumni-Data-Management-System" },
    ],
  },
} satisfies Record<string, Project>;

/* ------------------------------------------------------------ experience */

export const experience = [
  {
    company: "IdentifYou Technologies",
    role: "AI Cloud Data Collaboration Engineer",
    kind: "Internship",
    place: "Remote",
    when: "Jun to Aug 2026",
    lead: "The same product can be configured in many ways, and each one has a different cost. I worked on the Snowflake app that calculates it.",
    points: [
      "Built the cost-modelling app in Python, SQL, Snowpark and Streamlit. It calculates bill-of-materials, routing, overhead and pricing costs.",
      "Used Snowflake Cortex AI to read incoming requests for quotation and turn them into something the app can price.",
      "Refactored 17 views and stored procedures into parameterised, schema-relative SQL, so the app works with Snowflake’s Native App format.",
    ],
  },
  {
    company: "ValueKare Technologies",
    role: "Software Development Intern",
    kind: "Internship",
    place: "Jaipur, on site",
    when: "Dec 2025 to Jan 2026",
    lead: "Doctors, administrators and patients each see a different side of this outpatient system. I worked on its React front end.",
    points: [
      "Added role-based sign-in for doctors, administrators and patients in React, covering more than 10 routes.",
      "Tested and debugged more than 15 REST endpoints in Postman, and fixed the CORS errors between the front end and the API.",
      "Built the pages that were still missing and redesigned the interface so it works on any screen size.",
    ],
  },
];

/** What the IdentifYou app does with a request for quotation, in order. */
export const quotationSteps = [
  { name: "Extract", detail: "Pull the details out of the document" },
  { name: "Translate", detail: "Bring it into one language" },
  { name: "Classify", detail: "Work out what is being asked for" },
  { name: "Map", detail: "Match it to a product configuration" },
  { name: "Assess", detail: "Score how well the bill of materials fits" },
];

export const quotationCosts = ["Bill of materials", "Routing", "Overhead", "Pricing"];

/* ----------------------------------------------------------------- about */

export const about = {
  story: [
    "I did my schooling in Sikkim, Class X in Makha and Class XII in Singtam, and I’m still here, studying computer science at NIT Sikkim. I graduate in 2027.",
    "I started out with web apps and then moved towards data. My first internship was front-end work on an outpatient system, and my second was a cost-modelling app in Snowflake. Between the two I trained a model that writes photo captions. My latest project is a monitor that warns you when a machine bearing is about to fail.",
    "On campus I’m a Placement Coordinator and the UI/UX Lead of the Web Development Cell. I also look after the accounts for DevCans, our coding club, and I’m General Secretary of the Cultural and Creative Society.",
  ],
  principles: [
    {
      rule: "Start with a simple baseline.",
      evidence:
        "My remaining-life model is off by 36% on average. That only means something because I also tried a simple guess, and it was off by 89%.",
    },
    {
      rule: "Test on data the model hasn’t seen.",
      evidence:
        "For the monitor, I keep whole bearings out of training. For the captions, I split by photo, because each photo has five captions and they all need to stay on the same side.",
    },
    {
      rule: "Be open about what doesn’t work.",
      evidence:
        "If the bearing monitor gets less healthy data to learn from, it raises false alarms on 4 of 8 healthy bearings. I put that in the README next to the good results.",
    },
  ],
  coursework: [
    "Data structures and algorithms",
    "Database systems",
    "Operating systems",
    "Computer networks",
    "Object-oriented programming",
  ],
};

export const education = [
  { what: "B.Tech, Computer Science and Engineering", where: "NIT Sikkim", when: "2023 to 2027", mark: "CGPA 7.5 / 10" },
  { what: "Class XII, PCM", where: "Government Senior Secondary School, Singtam", when: "2022", mark: "88.2%" },
  { what: "Class X", where: "Government Senior Secondary School, Makha", when: "2020", mark: "90.6%" },
];

/* -------------------------------------------------------------- timeline */

export type Lane = "Study" | "Work" | "Projects" | "Campus";

/** Months are "YYYY-MM". Leave `to` out for anything still going on. */
export const timeline: { lane: Lane; name: string; detail?: string; from: string; to?: string }[] = [
  { lane: "Study", name: "B.Tech, Computer Science", detail: "NIT Sikkim", from: "2023-08" },
  { lane: "Work", name: "ValueKare", detail: "Software Development Intern", from: "2025-12", to: "2026-01" },
  { lane: "Work", name: "IdentifYou", detail: "AI Cloud Data Collaboration Engineer", from: "2026-06", to: "2026-08" },
  { lane: "Projects", name: "AlumniHub", from: "2025-10", to: "2025-12" },
  { lane: "Projects", name: "Image captions", from: "2026-02", to: "2026-04" },
  { lane: "Projects", name: "Bearing monitor", from: "2026-11", to: "2026-12" },
  { lane: "Campus", name: "UI/UX Lead", detail: "Web Development Cell", from: "2024-11" },
  { lane: "Campus", name: "Treasurer", detail: "DevCans coding club", from: "2024-11" },
  { lane: "Campus", name: "Placement Coordinator", detail: "Training and Placement Cell", from: "2025-05" },
  { lane: "Campus", name: "General Secretary", detail: "Cultural and Creative Society", from: "2026-04" },
];

/** The timeline runs from the first month here to the last. `today` draws the marker. */
export const timelineRange = { from: "2023-08", to: "2027-06", today: "2026-12" };

/* ---------------------------------------------------------------- skills */

export const skillSources = {
  bearing: "Bearing monitor",
  captions: "Caption model",
  alumnihub: "AlumniHub",
  identifyou: "IdentifYou",
  valuekare: "ValueKare",
} as const;

export type SkillSource = keyof typeof skillSources;

/** `in` lists where each skill was actually used. Skills without it come from coursework or self-study. */
export const skills: { group: string; items: { name: string; in?: SkillSource[] }[] }[] = [
  {
    group: "Languages",
    items: [
      { name: "Python", in: ["bearing", "captions", "identifyou"] },
      { name: "SQL", in: ["identifyou", "alumnihub"] },
      { name: "TypeScript", in: ["alumnihub"] },
      { name: "JavaScript", in: ["alumnihub", "captions", "valuekare"] },
      { name: "Java" },
      { name: "C++" },
      { name: "C" },
    ],
  },
  {
    group: "Machine learning",
    items: [
      { name: "PyTorch", in: ["captions"] },
      { name: "Transformers", in: ["captions"] },
      { name: "ResNet50", in: ["captions"] },
      { name: "scikit-learn", in: ["bearing"] },
      { name: "Random forests", in: ["bearing"] },
      { name: "PCA", in: ["bearing"] },
      { name: "Anomaly detection", in: ["bearing"] },
      { name: "Feature engineering", in: ["bearing"] },
      { name: "Prompt engineering" },
    ],
  },
  {
    group: "Signals and data",
    items: [
      { name: "Pandas", in: ["bearing", "captions"] },
      { name: "NumPy", in: ["bearing", "captions"] },
      { name: "SciPy", in: ["bearing"] },
      { name: "FFT", in: ["bearing"] },
      { name: "Envelope analysis", in: ["bearing"] },
      { name: "Digital filtering", in: ["bearing"] },
      { name: "Time series", in: ["bearing"] },
      { name: "Matplotlib", in: ["bearing", "captions"] },
      { name: "Bokeh", in: ["bearing"] },
      { name: "Jupyter", in: ["captions"] },
    ],
  },
  {
    group: "Front end",
    items: [
      { name: "React", in: ["alumnihub", "valuekare"] },
      { name: "React Router", in: ["alumnihub", "valuekare"] },
      { name: "Vite", in: ["alumnihub"] },
      { name: "Tailwind CSS", in: ["alumnihub"] },
      { name: "HTML", in: ["alumnihub", "captions", "valuekare"] },
      { name: "CSS", in: ["alumnihub", "captions", "valuekare"] },
      { name: "Responsive design", in: ["alumnihub", "valuekare"] },
    ],
  },
  {
    group: "Back end",
    items: [
      { name: "Express", in: ["alumnihub"] },
      { name: "Node.js", in: ["alumnihub"] },
      { name: "REST APIs", in: ["alumnihub", "valuekare"] },
      { name: "Flask", in: ["captions"] },
      { name: "Streamlit", in: ["identifyou"] },
    ],
  },
  {
    group: "Databases",
    items: [
      { name: "PostgreSQL", in: ["alumnihub"] },
      { name: "MySQL", in: ["alumnihub"] },
      { name: "Snowflake", in: ["identifyou"] },
      { name: "Snowpark", in: ["identifyou"] },
      { name: "Cortex AI", in: ["identifyou"] },
      { name: "Prisma", in: ["alumnihub"] },
      { name: "MongoDB" },
    ],
  },
  {
    group: "Tools",
    items: [
      { name: "Git and GitHub", in: ["bearing", "captions", "alumnihub"] },
      { name: "Docker", in: ["alumnihub", "captions"] },
      { name: "Postman", in: ["valuekare"] },
      { name: "Bitbucket" },
      { name: "Linux" },
      { name: "Figma" },
      { name: "Agile and Scrum" },
    ],
  },
];

/* --------------------------------------------- results and certificates */

export const results: { claim: string; detail: string; link?: { label: string; href: string } }[] = [
  {
    claim: "4 of 4 bearing failures caught early",
    detail: "The alarms came a median of 9.6 days before failure, on NASA’s run-to-failure data.",
    link: {
      label: "Results file",
      href: "https://github.com/SushilGupta01/bearing-health-monitoring/blob/main/reports/results.md",
    },
  },
  // EDIT: add results and awards here as you earn them. `link` is optional.
];

/** Worded as printed on the certificate. The picture is src/assets/identifyou-certificate.webp. */
export const certificate = {
  name: "Certificate of Internship",
  issuer: "IdentifYou Technologies",
  detail: "AI Data Engineering Intern, 1 June to 31\u00a0July\u00a02026",
  alt: "Certificate of Internship presented to Sushil Kumar Gupta by IdentifYou Technologies, signed by its CEO and its SVP of Technology and Operations.",
};
