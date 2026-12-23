export const stops = [
  {
    id: "landing",
    name: "Landing",
    title: "Praveen Chourasia",
    label: "Meet Praveen",
    to: "about",
    tag: "PC–01   /   AI Engineer",
    at: 0,
    x: 0,
  },
  {
    id: "compute",
    name: "Compute array",
    title: "I trained a GPT on a laptop.",
    label: "MiniGPT-X",
    to: "project/minigpt-x",
    tag: "12M parameters",
    at: 18,
    x: 3,
  },
  {
    id: "memory",
    name: "Memory vault",
    title: "Which incident matches this error?",
    label: "Precedent",
    to: "project/precedent",
    tag: "686 tests   /   96% coverage",
    at: 36,
    x: -2,
  },
  {
    id: "tools",
    name: "Tool bridge",
    title: "How much access should an agent have?",
    label: "DevOps MCP",
    to: "project/devops-mcp",
    tag: "Read-only access",
    at: 54,
    x: -4,
  },
  {
    id: "vision",
    name: "Vision & autonomy",
    title: "From underwater robots to edge AI",
    label: "Explore my work",
    to: "career",
    tag: "Intel   /   Team SRMAUV",
    at: 72,
    x: 1,
  },
  {
    id: "io",
    name: "I/O edge",
    title: "Let’s build something.",
    label: "GitHub",
    to: "contact",
    tag: "Praveen Chourasia",
    at: 90,
    x: 0,
  },
];
export const end = stops.at(-1)!.at;
export const nearest = (d: number) =>
  stops.reduce(
    (best, s, i) =>
      Math.abs(s.at - d) < Math.abs(stops[best].at - d) ? i : best,
    0,
  );
export const groups = [
  ["minigpt-x", "microgpt", "mini-gpt-customizer"],
  ["precedent", "rag-lens"],
  ["devops-mcp", "hotel-runner", "mirror"],
  ["dlstreamer", "auv", "robot-vision", "freshscan", "nav2"],
];
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(x, b));
export function integrate(
  d: number,
  speed: number,
  desired: number,
  dt: number,
) {
  const next = desired + (speed - desired) * Math.exp(-dt * 23);
  const pos = clamp(d + next * dt, 0, end);
  return { pos, speed: pos === 0 || pos === end ? 0 : next };
}
