export type Chapter = {
  id: string;
  name: string;
  subject: string;
  title: [string, string];
  synopsis: string;
  focus: [number, number];
  accent: string;
  links: [string, string][];
};
export const stops: Chapter[] = [
  {
    id: "landing",
    name: "Introduction",
    subject: "AI Engineer",
    title: ["Praveen", "Chourasia"],
    synopsis:
      "I build language models, retrieval systems and real-time vision pipelines. At Intel, I improved GPU throughput by up to 8× for multi-stream video analytics.",
    focus: [0.79, 0.33],
    accent: "#ffbf82",
    links: [],
  },
  {
    id: "compute",
    name: "MiniGPT-X",
    subject: "Language models",
    title: ["A GPT trained", "on a laptop."],
    synopsis:
      "I built the tokenizer, transformer and streaming API for MiniGPT-X. Training the 12-million-parameter model on TinyStories took 73 minutes for 24,000 steps on an Apple M5.",
    focus: [0.744, 0.47],
    accent: "#ffc186",
    links: [
      ["Inside MiniGPT-X", "project/minigpt-x"],
      ["More models", "models"],
    ],
  },
  {
    id: "memory",
    name: "Precedent",
    subject: "Retrieval & evaluation",
    title: ["An error with", "a history."],
    synopsis:
      "Precedent matches a stack trace to past incidents and checks each citation before returning an answer. The project has 686 automated tests and 96% coverage.",
    focus: [0.71, 0.46],
    accent: "#99dbed",
    links: [
      ["Explore Precedent", "project/precedent"],
      ["RAG Lens results", "project/rag-lens"],
    ],
  },
  {
    id: "tools",
    name: "DevOps MCP",
    subject: "Agent tools",
    title: ["Access with", "limits."],
    synopsis:
      "I built DevOps MCP so an AI assistant can inspect one project, run its tests and explain what it finds. It can’t write files or open a shell. A dashboard records every request.",
    focus: [0.8, 0.51],
    accent: "#f4c9a1",
    links: [
      ["Explore DevOps MCP", "project/devops-mcp"],
      ["More agent tools", "agents"],
    ],
  },
  {
    id: "vision",
    name: "Vision & robotics",
    subject: "Team SRMAUV / Intel",
    title: ["From the ocean", "to edge AI."],
    synopsis:
      "I started with underwater robots, combining camera and sensor data in low visibility. At Intel, I tuned video pipelines across one to eight streams, increasing GPU throughput by up to 8×.",
    focus: [0.79, 0.47],
    accent: "#a2dcf1",
    links: [
      ["See my experience", "career"],
      ["Vision projects", "vision"],
    ],
  },
  {
    id: "io",
    name: "Get in touch",
    subject: "Contact",
    title: ["Let’s build", "something."],
    synopsis:
      "I’m Praveen, an AI engineer based in Chennai. I’m open to engineering roles, freelance work and collaborations.",
    focus: [0.78, 0.37],
    accent: "#ffc691",
    links: [],
  },
];
export const groups = [
  ["minigpt-x", "microgpt", "mini-gpt-customizer"],
  ["precedent", "rag-lens"],
  ["devops-mcp", "hotel-runner", "mirror"],
  ["dlstreamer", "auv", "robot-vision", "freshscan", "nav2"],
];
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(x, b));
export const station = (hash: string) =>
  stops.findIndex((c) => hash === "station/" + c.id);
export const linkTo = (i: number) => "#station/" + stops[i].id;
export const imageOf = (i: number, suffix = "") =>
  "/film/" + stops[i].id + suffix + ".webp";
export const num = (i: number) => String(i + 1).padStart(2, "0");
export const artFor = (id: string) => {
  const group = groups.findIndex((g) => g.includes(id));
  return group === -1 ? 0 : group + 1;
};
