export const openSource = {
  role: 'Open-Source AI Developer',
  period: 'October 2026',
  context: 'Hacktoberfest',
  projects: [
    {
      name: 'GraveDigger',
      href: 'https://github.com/DevSrivastava14/GraveDigger',
      summary:
        'Reads a Git history for deleted files, ranks the notable ones, and writes a self-contained HTML graveyard. A local Ollama model drafts the epitaph. The code keeps the facts. The README badge reports 132 tests.',
    },
    {
      name: 'ScopeSentry',
      href: 'https://github.com/DevSrivastava14/SCOPE_SENTRY',
      summary:
        'Compares an agreement with a new client request. A React and FastAPI app asks Groq for a structured finding, shows the supporting excerpt, and leaves the reply editable. It does not treat the model as certain.',
    },
    {
      name: 'DustBunny',
      href: 'https://github.com/DevSrivastava14/DustBunny',
      summary:
        'A local file organizer. FastAPI and Ollama qwen3.5:2b suggest a category, filename, and folder for text, Markdown, and PDF files. It does not move, rename, or delete anything on its own.',
    },
  ],
}

export const internships = [
  {
    role: 'AI/ML Intern',
    org: 'SkillCraft Technology',
    period: 'September–October 2026',
    summary:
      'Internship completion is recorded with a certificate. The mini-projects from that period were not in the repositories inspected for this page, so they are not described here.',
  },
  {
    role: 'AI Engineering Intern',
    org: 'SmartInternz',
    period: 'February–April 2026',
    summary:
      'An AI engineering internship with a completion certificate. Training projects from that period were not in the repositories inspected here, so no project claim is added.',
  },
]

export const education = {
  school: 'JSS Academy of Technical Education',
  degree: 'B.Tech in Computer Science',
  period: '2024–2028 (Expected)',
}

export const credentials = [
  {
    id: 'hacktoberfest',
    title: 'Hacktoberfest 2026 Completionist Certificate',
    issuer: 'The Hacktoberfest team',
    facts: [{ label: 'Achievement date', value: 'October 25, 2026' }],
    file: '/credentials/hacktoberfest-2026-completionist-certificate-2026.png',
    kind: 'image',
    width: 1600,
    height: 1131,
  },
  {
    id: 'skillcraft-completion',
    title: 'Certificate of Completion — Machine Learning Internship',
    issuer: 'SkillCraft Technology',
    facts: [
      { label: 'Internship period', value: 'September 15, 2026 – October 15, 2026' },
      { label: 'Issue date', value: 'October 16, 2026' },
      { label: 'Certificate ID', value: 'SCT/SEP26/5068' },
    ],
    file: '/credentials/SkillCraft Certificate.pdf',
    kind: 'pdf',
    preview: {
      src: '/credentials/skillcraft-certificate-preview.png',
      width: 2337,
      height: 1653,
    },
  },
  {
    id: 'smartbridge',
    title: 'Virtual Internship Completion Certificate — Artificial Intelligence',
    issuer: 'SmartBridge',
    facts: [
      { label: 'Program period', value: 'February 23, 2026 – April 27, 2026' },
      { label: 'Issue date', value: 'April 27, 2026' },
      { label: 'Certificate ID', value: 'VIP-AI-2026-31722' },
    ],
    note: 'The signature line names SmartBridge & SmartInternz.',
    file: '/credentials/SmartBridge.pdf',
    kind: 'pdf',
    preview: {
      src: '/credentials/smartbridge-certificate-preview.png',
      width: 1700,
      height: 2200,
    },
  },
]

export const engineeringPrinciples = [
  {
    title: 'Architecture before extra machinery',
    detail:
      'PaperMind uses in-memory FAISS for one paper. ComputeGrid uses a Redis list of ids and keeps the job row in PostgreSQL. The simpler store is there because it matches the current scope.',
  },
  {
    title: 'Reproducible and testable paths',
    detail:
      'AgentEval freezes the dataset clock and stores a validated run file. InferBench’s tests do not call Ollama. A result that cannot be rerun or inspected is not treated as evidence.',
  },
  {
    title: 'Evaluation that can fail in public',
    detail:
      'A judge timeout is a null score and an error string, not a zero that disappears into an average. PaperMind’s DeepEval run records the questions that rate limits left unfinished.',
  },
  {
    title: 'Look at the failure, not only the happy path',
    detail:
      'ComputeGrid’s claim is a conditional update because two workers can race. PaperMind routes images around a text cross-encoder because that model cannot see them.',
  },
  {
    title: 'Measure the thing you claim',
    detail:
      'InferBench keeps the client clock separate from the server’s nanosecond fields, and it says when three samples make a percentile meaningless.',
  },
  {
    title: 'Name the trade-off',
    detail:
      'A process-local index is fast to rebuild and useless as a library. A shared Docker image is simple and is not a measured production deployment. Those limits stay next to the design.',
  },
]
