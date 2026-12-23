import { clamp, stops, station } from "./route";

export const hash = () => location.hash.slice(1);
export const reading = (v: string) =>
  ["read", "work", "reach", "experience"].includes(v);
export const memory = {
  get(key: string) {
    try {
      return sessionStorage.getItem("film." + key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      sessionStorage.setItem("film." + key, value);
    } catch {
      /* optional */
    }
  },
};
const initial = station(hash());
export const motion = {
  index:
    initial >= 0
      ? initial
      : clamp(Number(memory.get("chapter")) || 0, 0, stops.length - 1),
  from: initial >= 0 ? initial : 0,
  playhead: 1,
  opening: !hash() && !memory.get("seen"),
  pointerX: 0,
  pointerY: 0,
  wheel: memory.get("wheel") || "auto",
};

export function cut(to: number, instant = false) {
  const previous = motion.index;
  motion.from = previous;
  motion.index = to;
  motion.opening = false;
  motion.playhead = instant || to === previous ? 1 : 0;
  memory.set("chapter", String(to));
  memory.set("seen", "1");
}
let last = -Infinity,
  wheelAt = -Infinity,
  sum = 0;
export function listen(
  el: HTMLElement,
  advance: (i: number) => void,
  skip: () => void,
) {
  let origin: { x: number; y: number } | null = null;
  function nudge(direction: number) {
    const now = performance.now();
    if (now - last < 680) return;
    const to = clamp(motion.index + direction, 0, stops.length - 1);
    if (to !== motion.index) {
      last = now;
      advance(to);
    }
  }
  function wheel(e: WheelEvent) {
    if (
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.shiftKey ||
      Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
      el.scrollHeight > el.clientHeight + 1
    )
      return;
    const now = performance.now(),
      dy = e.deltaY * (e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? 500 : 1);
    if (now - wheelAt > 165 || dy * sum < 0) sum = 0;
    wheelAt = now;
    sum += dy;
    // Ignore the decay of a trackpad fling until a new gesture starts.
    if (Math.abs(sum) < 34 || Math.abs(sum - dy) >= 34) return;
    if (motion.wheel === "auto")
      motion.wheel = motion.index === 0 && sum > 0 ? "down" : "up";
    memory.set("wheel", motion.wheel);
    nudge(Math.sign(sum) * (motion.wheel === "down" ? 1 : -1));
  }
  function key(e: KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.repeat) return;
    if (e.key === "Escape") {
      skip();
      return;
    }
    if (
      (e.target as Element).closest(
        "button,input,a,select,textarea,[contenteditable]",
      )
    )
      return;
    const k = e.key.toLowerCase();
    if (
      el.scrollHeight > el.clientHeight + 1 &&
      ["arrowup", "arrowdown", "pagedown", "pageup", " "].includes(k)
    )
      return;
    const direction = ["w", "arrowup", "arrowright", "pagedown", " "].includes(
      k,
    )
      ? 1
      : ["s", "arrowdown", "arrowleft", "pageup"].includes(k)
        ? -1
        : 0;
    if (direction) {
      e.preventDefault();
      nudge(direction);
    }
  }
  function pointer(e: PointerEvent) {
    if (e.pointerType !== "mouse") return;
    motion.pointerX = clamp(e.clientX / innerWidth) * 2 - 1;
    motion.pointerY = clamp(e.clientY / innerHeight) * 2 - 1;
  }
  function start(e: TouchEvent) {
    origin =
      e.touches.length === 1
        ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
        : null;
  }
  function end(e: TouchEvent) {
    if (!origin) return;
    const dx = origin.x - e.changedTouches[0].clientX,
      dy = origin.y - e.changedTouches[0].clientY;
    origin = null;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 55) nudge(Math.sign(dx));
    else if (Math.abs(dy) > 46 && el.scrollHeight <= el.clientHeight + 1)
      nudge(Math.sign(dy));
  }
  function clear() {
    origin = null;
    sum = 0;
    last = -Infinity;
    motion.pointerX = motion.pointerY = 0;
  }
  el.addEventListener("wheel", wheel, { passive: true });
  el.addEventListener("pointermove", pointer);
  el.addEventListener("touchstart", start, { passive: true });
  el.addEventListener("touchend", end);
  el.addEventListener("touchcancel", clear);
  window.addEventListener("keydown", key);
  window.addEventListener("blur", clear);
  return () => {
    el.removeEventListener("wheel", wheel);
    el.removeEventListener("pointermove", pointer);
    el.removeEventListener("touchstart", start);
    el.removeEventListener("touchend", end);
    el.removeEventListener("touchcancel", clear);
    window.removeEventListener("keydown", key);
    window.removeEventListener("blur", clear);
  };
}
