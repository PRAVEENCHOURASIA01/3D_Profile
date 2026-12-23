export type ProjectCategory =
  "LLMs" | "RAG" | "Agents & MCP" | "Vision" | "Robotics" | "Tools";

export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  highlights: string[];
  tech: string[];
  categories: ProjectCategory[];
  github?: string;
  demo?: string;
  image?: string;
  /** Short metric shown on the card, e.g. "686 tests". */
  metric?: { value: string; label: string };
  featured?: boolean;
  result?: { value: string; context: string };
  /** Two colours used for the card's generated artwork. */
  palette: [string, string];
}

export interface Experience {
  role: string;
  org: string;
  period: string;
  location?: string;
  kind: "work" | "lead" | "education";
  points: string[];
  tags: string[];
}

export const profile = {
  name: "Praveen Chourasia",
  firstName: "Praveen",
  title: "AI Engineer",
  roles: [
    "AI Engineer",
    "LLM Systems Builder",
    "RAG & Agents Engineer",
    "Edge AI Developer",
  ],
  tagline: "I train the models, and ship the AI systems around them.",
  intro:
    "I build LLM-powered systems end to end: from transformers trained from scratch to production RAG services, MCP servers for AI agents, and real-time edge AI pipelines.",
  location: "Chennai, Tamil Nadu, India",
  availability:
    "Open to internships, full-time roles, freelance and collaborations",
  status: "B.Tech CSE (IoT) · SRMIST",
  resume: "/resume.pdf",
  photo: "/praveenpic.jpeg",

  contact: {
    email: "pcodes007@gmail.com",
    message:
      "Building something with LLMs, RAG, agents or edge AI? Hiring for an AI role? I'd love to hear about it.",
  },

  social: {
    github: "https://github.com/PRAVEENCHOURASIA01",
    linkedin: "https://www.linkedin.com/in/praveen-chourasia/",
    twitter: "https://x.com/pcodes007",
    instagram: "https://www.instagram.com/_impraveeen_/",
    leetcode: "https://leetcode.com/u/yeSgX67JHs/",
  },

  about: {
    paragraphs: [
      "I'm an AI engineer who started out in robotics. Leading the software and research teams at SRMAUV, I spent my days getting autonomous underwater vehicles to see, decide and act in places where nothing works the first time. That taught me the habit I bring to AI work: measure everything, and don't trust a system until it survives the real world.",
      "Today I build the systems that put models to work: retrieval-augmented generation with answers you can check, MCP servers that give AI agents safe, structured tools, and small GPTs written from scratch so I understand every layer. At Intel I tuned multi-stream edge AI video pipelines to run up to 8× faster.",
      "I care about evaluation, honest numbers and software that's ready for production: tests, CI, observability and security, not just a demo notebook.",
    ],
    facts: [
      { label: "Based in", value: "Chennai, India" },
      { label: "Studying", value: "B.Tech CSE, SRMIST" },
      { label: "Focus", value: "LLMs · RAG · Agents" },
      { label: "Previously", value: "Intel · SRMAUV" },
    ],
  },

  stats: [
    {
      value: 8,
      suffix: "×",
      label: "GPU throughput gain on Intel edge AI pipelines",
    },
    {
      value: 686,
      suffix: "",
      label: "automated tests in Precedent, at 96% coverage",
    },
    {
      value: 12,
      suffix: "M",
      label: "parameter GPT trained from scratch on a laptop",
    },
    {
      value: 12,
      suffix: "+",
      label: "AI & systems projects shipped on GitHub",
    },
  ],

  skills: {
    "LLMs & GenAI": [
      "Transformers",
      "PyTorch",
      "LLM Fine-tuning",
      "Tokenizers (BPE)",
      "KV Cache",
      "RoPE / SwiGLU",
      "Ollama",
      "OpenAI API",
      "Prompt Engineering",
      "ONNX / INT8",
    ],
    "RAG & Agents": [
      "RAG",
      "Hybrid Search",
      "BM25",
      "pgvector",
      "Reranking",
      "RRF Fusion",
      "MCP",
      "AI Agents",
      "LLM Evaluation",
      "Prompt-Injection Defence",
    ],
    "Vision & Edge AI": [
      "Computer Vision",
      "YOLOv8",
      "OpenCV",
      "OpenVINO",
      "Intel DL Streamer",
      "GStreamer",
      "MobileNetV2",
      "Intel RealSense",
    ],
    Engineering: [
      "Python",
      "Rust (PyO3)",
      "TypeScript",
      "C++",
      "FastAPI",
      "PostgreSQL",
      "Redis",
      "React",
      "Three.js",
      "Tauri",
    ],
    "MLOps & Cloud": [
      "Docker",
      "GitHub Actions",
      "CI/CD",
      "OpenTelemetry",
      "Prometheus",
      "pytest",
      "Linux",
      "AWS",
      "Git",
    ],
    Robotics: ["ROS 2", "Nav2", "SLAM", "Gazebo", "Sensor Fusion", "PX4"],
  } as Record<string, string[]>,

  projects: [
    {
      id: "precedent",
      result: {
        value: "96%",
        context: "test coverage across 686 automated tests.",
      },
      title: "Precedent",
      tagline: "Find the previous incident that matches a new error",
      description:
        "A self-hosted RAG service that indexes runbooks, postmortems and incident records, matches a pasted stack trace to past incidents, and answers on-call questions with server-validated citations. AI agents reach it through an MCP server.",
      highlights: [
        "Hybrid retrieval: pgvector HNSW + Postgres full-text + a log error-signature channel, fused with Reciprocal Rank Fusion and reranked",
        "Citations validated server-side; ungrounded answers flagged, and prompt injections in documents quarantined",
        "Rust/PyO3 kernels for chunking, fingerprinting, embeddings and BM25: 3–10× faster than Python",
        "686 tests at 96% coverage; CI gated by an evaluation harness (recall@k, MRR, faithfulness)",
        "Production-ready: scoped API keys, rate limiting, OpenTelemetry, Prometheus, Docker",
      ],
      tech: ["Python", "FastAPI", "Rust", "pgvector", "Redis", "MCP", "Docker"],
      categories: ["RAG", "Agents & MCP", "LLMs"],
      github: "https://github.com/PRAVEENCHOURASIA01/precedent",
      metric: { value: "686", label: "tests · 96% cov" },
      featured: true,
      palette: ["#3DA9FF", "#8B5CF6"],
    },
    {
      id: "rag-lens",
      result: {
        value: "0.788",
        context:
          "Hit@5 with hybrid retrieval and reranking, up from 0.558 with dense retrieval alone.",
      },
      title: "RAG Lens",
      tagline: "Measure which retrieval strategy finds the strongest evidence",
      description:
        "Every stage of retrieval-augmented generation, from chunking, embeddings, BM25 and fusion to reranking, context building and cited answers, is a small, swappable component measured against a golden dataset. Core algorithms are written by hand.",
      highlights: [
        "Hybrid + cross-encoder reranking reached Hit@5 0.788 vs 0.558 for dense alone (p < 0.01)",
        "BM25, RRF, retrieval metrics, paired significance tests and PCA implemented from scratch",
        "Runs fully offline; optional local LLM via Ollama, no paid APIs",
        "Failure analysis: most wrong answers traced back to retrieval misses",
      ],
      tech: ["Python", "Embeddings", "BM25", "Cross-encoders", "Ollama"],
      categories: ["RAG", "LLMs"],
      github: "https://github.com/PRAVEENCHOURASIA01/RAG-lens",
      metric: { value: "0.788", label: "Hit@5" },
      featured: true,
      palette: ["#22D3EE", "#3DA9FF"],
    },
    {
      id: "minigpt-x",
      result: {
        value: "73 min",
        context:
          "to train a 12M-parameter GPT for 24,000 steps on an Apple M5.",
      },
      title: "MiniGPT-X",
      tagline: "A modern GPT trained from scratch on a laptop",
      description:
        "A 12M-parameter decoder-only transformer with a custom byte-level BPE tokenizer, RoPE, RMSNorm, SwiGLU and SDPA attention, trained on TinyStories on an Apple M5, served through a FastAPI streaming API with a web UI.",
      highlights: [
        "Perplexity 5.12 per token, 0.592 bits-per-byte on validation",
        "24k training steps in 73 minutes at ~12k tokens/s on Apple MPS",
        "KV-cache generation and token streaming over FastAPI",
        "32 passing tests; every reported number comes from logged experiments",
      ],
      tech: ["PyTorch", "Transformers", "BPE", "FastAPI", "MPS"],
      categories: ["LLMs"],
      github: "https://github.com/PRAVEENCHOURASIA01/minigpt-x",
      metric: { value: "12M", label: "params" },
      featured: true,
      palette: ["#8B5CF6", "#EC4899"],
    },
    {
      id: "devops-mcp",
      result: {
        value: "1 project",
        context:
          "per server, with read-only access and a dashboard for reviewing tool calls.",
      },
      title: "DevOps MCP",
      tagline: "Policy-restricted project access for AI assistants",
      description:
        "A local-first Model Context Protocol server that gives an AI assistant structured, policy-limited access to one software project: files, Git state, dependencies, quality signals and its pytest suite. It ships with a live dashboard that shows every JSON-RPC message.",
      highlights: [
        "Built on the official MCP Python SDK with Pydantic and uv",
        "Works with any MCP host (Claude Desktop, VS Code, …) and needs no API keys",
        "Security model: containment to one project root, secret-file blocklist, no shell, and no tool that can write or send",
        "Web dashboard that runs the real server and shows tools, resources and prompts",
      ],
      tech: ["Python", "MCP", "Pydantic", "JSON-RPC", "uv"],
      categories: ["Agents & MCP", "Tools"],
      github: "https://github.com/PRAVEENCHOURASIA01/Devops-MCP",
      metric: { value: "MCP", label: "server" },
      palette: ["#10B981", "#3DA9FF"],
    },
    {
      id: "microgpt",
      title: "microgpt",
      tagline: "A GPT small enough to read in one sitting",
      description:
        "A tiny GPT in a single commented PyTorch file (attention, MLP, KV cache), plus a lab that measures what a model this size can and can't do, including answering RAG Lens questions with retrieval in context.",
      highlights: [
        "Character and hand-trained byte-level BPE tokenizers",
        "AdamW, warm-up + cosine decay, gradient clipping and best-checkpoint tracking",
        "Bits-per-byte evaluation against unigram and bigram baselines",
        "Every run records its command, settings, machine and git commit",
      ],
      tech: ["PyTorch", "Python", "BPE", "Evaluation"],
      categories: ["LLMs"],
      github: "https://github.com/PRAVEENCHOURASIA01/microgpt",
      palette: ["#F59E0B", "#EC4899"],
    },
    {
      id: "mirror",
      title: "MIRROR",
      tagline: "Black-box API behavior discovery and replication",
      description:
        "Point MIRROR at an HTTP API it barely knows. It runs controlled experiments, proposes candidate rules, refutes them with more experiments, and writes the surviving rules into an executable spec, then checks a replica against the real service with differential testing.",
      highlights: [
        "Hypothesis-driven experiment loop with a replayable hypothesis space",
        "Optional LLM assistant whose guesses are only accepted after deterministic checks",
        "Differential testing on an independent held-out set",
      ],
      tech: ["Python", "LLMs", "Testing", "HTTP"],
      categories: ["Agents & MCP", "Tools"],
      github: "https://github.com/PRAVEENCHOURASIA01/MIRROR",
      palette: ["#A78BFA", "#22D3EE"],
    },
    {
      id: "dlstreamer",
      result: {
        value: "Up to 8×",
        context:
          "GPU throughput after tuning video analytics across one to eight parallel streams at Intel.",
      },
      title: "Edge AI Video Analytics",
      tagline: "Multi-stream Intel DL Streamer pipelines (Intel internship)",
      description:
        "Real-time decode → detect → classify pipelines for person and vehicle analytics using Intel DL Streamer, GStreamer and OpenVINO, benchmarked across 1–8 parallel streams on CPU and GPU.",
      highlights: [
        "Up to 8× throughput on GPU through batching, inference intervals and shared model execution",
        "Tracked FPS, latency, memory and utilisation per stream",
        "Basis for my thesis on scalability of multi-stream edge AI pipelines",
      ],
      tech: ["OpenVINO", "DL Streamer", "GStreamer", "Python", "Linux"],
      categories: ["Vision"],
      github: "https://github.com/PRAVEENCHOURASIA01/dlstreamer_pipeline",
      metric: { value: "8×", label: "GPU speed-up" },
      palette: ["#3DA9FF", "#10B981"],
    },
    {
      id: "freshscan",
      title: "FreshScan",
      tagline: "Vision-based food freshness detection",
      description:
        "A full-stack system that detects food items with YOLOv8 and grades their freshness with a MobileNetV2 classifier, in real time from a webcam.",
      highlights: [
        "Two-stage pipeline: YOLOv8 detection → MobileNetV2 freshness classification",
        "FastAPI inference backend with model caching",
        "Next.js UI with live camera capture",
      ],
      tech: ["YOLOv8", "MobileNetV2", "FastAPI", "Next.js"],
      categories: ["Vision"],
      github: "https://github.com/PRAVEENCHOURASIA01/food-freshness-detector",
      palette: ["#22C55E", "#F59E0B"],
    },
    {
      id: "mini-gpt-customizer",
      title: "mini-gpt-customizer",
      tagline: "GPT pipeline from scratch with ONNX INT8 export",
      description:
        "A self-contained GPT-style language model and automated pipeline in PyTorch, tuned for Apple Silicon (MPS), with BPE tokenization, KV-cached decoding, auto-generated docs and ONNX INT8 quantization.",
      highlights: [
        "Pre-LN transformer blocks with causal self-attention and KV cache",
        "Automatic configuration for the available hardware, with CPU fallback",
        "ONNX export with INT8 quantization for lightweight inference",
      ],
      tech: ["PyTorch", "ONNX", "Quantization", "MPS"],
      categories: ["LLMs"],
      github: "https://github.com/PRAVEENCHOURASIA01/mini-gpt-customizer",
      demo: "https://mini-gpt-customizer-flame.vercel.app",
      palette: ["#EC4899", "#8B5CF6"],
    },
    {
      id: "hotel-runner",
      title: "Hotel Runner",
      tagline: "An AI agent that runs a hotel for a day",
      description:
        "An autonomous agent that runs a simulated 20-room hotel through an API: assigns rooms, schedules cleaning, answers guests and handles surprise notices, with a local LLM (Gemma via Ollama) checked by safety rules.",
      highlights: [
        "LLM decisions guarded by keyword rules so refunds and safety issues are never missed",
        "Resists guest messages that try to pass as instructions",
        "Live dashboard; honest post-mortem of what the model got wrong",
      ],
      tech: ["Python", "Ollama", "Gemma", "Agents"],
      categories: ["Agents & MCP", "LLMs"],
      github: "https://github.com/PRAVEENCHOURASIA01/hotel-runner",
      palette: ["#F97316", "#8B5CF6"],
    },
    {
      id: "diskverse",
      title: "DiskVerse",
      tagline: "Your disk as a 3D solar system",
      description:
        "An open-source, cross-platform 3D disk analyzer: folders become planets, subfolders moons, big files an asteroid belt, with a synced precision table and safe developer-cache cleanup.",
      highlights: [
        "Rust backend in a native webview (Tauri v2) + React Three Fiber",
        "Smart cleanup that only removes caches confirmed by a project marker",
        "One-line installers for macOS, Windows and Linux",
      ],
      tech: ["Rust", "Tauri", "React Three Fiber", "TypeScript"],
      categories: ["Tools"],
      github: "https://github.com/PRAVEENCHOURASIA01/DiskVerse",
      palette: ["#FACC15", "#3DA9FF"],
    },
    {
      id: "ticket-triage",
      title: "Ticket Triage API",
      tagline: "Auto-classifying support tickets, fully tested in Docker",
      description:
        "A FastAPI service that classifies support tickets by category, priority and sentiment so urgent issues surface first, with a full Postman/Newman test suite running inside Docker and CI publishing to GHCR.",
      highlights: [
        "Multi-stage Docker build, healthcheck-gated Compose stack",
        "Data-driven classifier tests: one request per CSV row",
        "CI: tests on every push; images published to GitHub Container Registry",
      ],
      tech: ["FastAPI", "PostgreSQL", "Docker", "GitHub Actions"],
      categories: ["Tools"],
      github: "https://github.com/PRAVEENCHOURASIA01/ticket-triage-api",
      palette: ["#64748B", "#3DA9FF"],
    },
    {
      id: "auv",
      result: {
        value: "Tenacity",
        context: "Special award at the 2024 TAC Challenge in Norway.",
      },
      title: "Autonomous Underwater Vehicle",
      tagline: "Perception & autonomy for Team SRMAUV",
      description:
        "Led research and software for a fully autonomous underwater vehicle built for international competitions: navigation, control, perception and machine learning for low-visibility deep-sea environments.",
      highlights: [
        "Real-time ROS 2 pipelines with OpenCV and sensor fusion",
        "Special 'Tenacity' award at TAC Challenge, Norway (2024)",
        "Mentored the software team through field deployment",
      ],
      tech: ["ROS 2", "OpenCV", "Python", "C++", "Sensor Fusion"],
      categories: ["Robotics", "Vision"],
      image: "/projects/auv.jpeg",
      palette: ["#0EA5E9", "#1E3A8A"],
    },
    {
      id: "robot-vision",
      title: "RealSense Robot Vision",
      tagline: "3D perception and interaction for a robot",
      description:
        "A robot vision system on the Intel RealSense D435i: YOLOv8 detection, depth-based 3D localisation, tracking, grasp-point detection, face recognition and voice commands.",
      highlights: [
        "RGB-D fusion for 3D localisation of detected objects",
        "Grasp detection for manipulation tasks",
        "Face recognition and voice commands for human-robot interaction",
      ],
      tech: ["YOLOv8", "RealSense", "OpenCV", "Python"],
      categories: ["Robotics", "Vision"],
      github: "https://github.com/PRAVEENCHOURASIA01/projectAIOT",
      image: "/projects/vision.jpeg",
      palette: ["#14B8A6", "#6366F1"],
    },
    {
      id: "nav2",
      title: "Nav2 Autonomous Rover",
      tagline: "SLAM and navigation, from simulation to hardware",
      description:
        "A differential-drive rover running Nav2 and slam_toolbox in Gazebo, with a documented path to the same stack on a Raspberry Pi 4 + LiDAR robot.",
      highlights: [
        "Simulation and real-robot bringup sharing the same TF tree and URDF",
        "SLAM mapping and autonomous navigation with Nav2",
      ],
      tech: ["ROS 2", "Nav2", "SLAM", "Gazebo"],
      categories: ["Robotics"],
      github: "https://github.com/PRAVEENCHOURASIA01/my_bot_nav2_sim",
      palette: ["#6366F1", "#0EA5E9"],
    },
  ] satisfies Project[] as Project[],

  experience: [
    {
      role: "Summer Intern",
      org: "Intel Corporation",
      period: "May 2025 – Jul 2025",
      kind: "work",
      points: [
        "Built real-time multi-stream video analytics (decode → detect → classify) with Intel DL Streamer, GStreamer and OpenVINO.",
        "Benchmarked CPU vs GPU across 1–8 parallel streams: FPS, latency, memory and utilisation.",
        "Reached up to 8× GPU throughput through batching, inference intervals, NIREQ tuning and shared model execution.",
      ],
      tags: ["OpenVINO", "DL Streamer", "Edge AI"],
    },
    {
      role: "Lead Researcher",
      org: "Team SRMAUV",
      period: "Feb 2025 – Sep 2025",
      kind: "lead",
      points: [
        "Led research on AUV navigation, control, perception, communication and ML for deep-sea environments.",
        "Designed real-time pipelines with ROS 2, Python, OpenCV and sensor fusion for low-visibility autonomy.",
      ],
      tags: ["Research", "ROS 2", "Perception"],
    },
    {
      role: "Software Lead",
      org: "Team SRMAUV",
      period: "Jun 2024 – Feb 2025",
      kind: "lead",
      points: [
        "Managed and mentored the software team building autonomous control and perception for international competitions.",
        "Won the special 'Tenacity' award at TAC Challenge, Norway (2024).",
      ],
      tags: ["Leadership", "Autonomy"],
    },
    {
      role: "3D Printing Systems Intern",
      org: "Kreator3D",
      period: "Mar 2024 – Apr 2024",
      kind: "work",
      points: [
        "Centralised control of 6 networked 3D printers with a print server, real-time monitoring and queue management.",
      ],
      tags: ["Linux", "Networking"],
    },
    {
      role: "B.Tech, Computer Science (IoT)",
      org: "SRM Institute of Science and Technology",
      period: "Aug 2023 – Present",
      kind: "education",
      points: [
        "Thesis: performance and scalability of a multi-stream edge AI video analytics pipeline using Intel DL Streamer.",
        "Coursework in AI, data science, algorithms, linear algebra, probability and statistics.",
      ],
      tags: ["AI", "IoT", "Algorithms"],
    },
  ] satisfies Experience[] as Experience[],

  achievements: [
    {
      title: "Special Award: 'Tenacity'",
      org: "TAC Challenge, Norway",
      year: "2024",
    },
    { title: "3rd Prize", org: "IEI QuadFusion Hackathon", year: "2025" },
    {
      title: "AWS Cloud Foundations",
      org: "Amazon Web Services",
      year: "Certification",
    },
    { title: "Java Programming", org: "NPTEL", year: "Certification" },
    { title: "Networking Basics", org: "Cisco", year: "Certification" },
  ],
};

export type Profile = typeof profile;
