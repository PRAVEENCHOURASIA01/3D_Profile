import { clamp, end, integrate, nearest, stops } from "./route";
const get = (key: string) => {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
};
export const state = {
  distance: clamp(Number(get("distance")) || 0, 0, end),
  speed: 0,
  phase: 0,
  yaw: 0,
  heading: 1,
  reverse: 0,
  intro: location.hash || get("seen") ? 5 : 0,
  time: 0,
  paused: false,
  flip: get("wheel") === "true",
  ready: false,
  direction: 0,
  impulse: 0,
  until: 0,
  active: -1,
  low: false,
  dirty: true,
  notify: () => {},
  fail: () => {},
};
export function save() {
  try {
    sessionStorage.setItem("distance", String(state.distance));
    sessionStorage.setItem("wheel", String(state.flip));
    if (state.intro >= 4.5) sessionStorage.setItem("seen", "1");
  } catch {
    /* Storage is optional. */
  }
}
export function stop() {
  Object.assign(state, { speed: 0, direction: 0, impulse: 0, until: 0 });
  save();
}
export function jump(i: number, replay = false) {
  stop();
  Object.assign(state, {
    distance: stops[i].at,
    intro: replay ? 0 : 5,
    phase: 0,
    heading: 1,
    yaw: 0,
    active: -1,
    reverse: 0,
    dirty: true,
  });
  save();
  state.notify();
}
export function skip() {
  if (state.intro < 4.5) {
    state.intro = 4.5;
    state.notify();
    save();
  }
}
export function step(dt: number) {
  const s = state;
  if (s.paused) return;
  s.time += dt;
  if (s.intro < 4.5) {
    s.intro += dt;
    if (s.intro >= 4.5) {
      save();
      s.notify();
    }
    return;
  }
  const before = s.distance;
  const target =
    s.direction * 1.78 || (performance.now() < s.until ? s.impulse : 0);
  const { pos, speed } = integrate(before, s.speed, target, dt);
  s.distance = pos;
  s.speed = Math.abs(speed) < 0.01 ? 0 : speed;
  const delta = pos - before;
  if (delta < 0) {
    s.reverse -= delta;
    if (s.reverse > 0.46) s.heading = -1;
  }
  if (delta > 0) {
    s.reverse = 0;
    s.heading = 1;
  }
  s.yaw +=
    (s.heading === 1 ? -s.yaw : Math.PI - s.yaw) * (1 - Math.exp(-dt * 14));
  s.phase = (1 + s.phase + (delta * (s.yaw > Math.PI / 2 ? -1 : 1)) / 1.56) % 1;
  const i = nearest(pos);
  const next =
    Math.abs(pos - stops[i].at) < (s.active === i ? 5.7 : 5.2) ? i : -1;
  if (nearest(before) !== i) s.notify();
  if (s.active !== next) {
    s.active = next;
    s.notify();
    save();
  }
}
export function input(el: HTMLElement) {
  const s = state;
  const wheel = (e: WheelEvent) => {
    if (s.paused || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    impulse(
      e.deltaY *
        (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 420 : 1) *
        (s.flip ? 1 : -1),
    );
  };
  function impulse(delta: number) {
    if (Math.abs(delta) < 0.55) return;
    skip();
    s.impulse = Math.sign(delta) * clamp(Math.abs(delta) * 0.13, 0.43, 2.6);
    s.until = performance.now() + 85;
  }
  let y = 0;
  function start(e: TouchEvent) {
    y = e.touches[0].clientY;
  }
  function move(e: TouchEvent) {
    if (s.paused || e.touches.length !== 1) return;
    const next = e.touches[0].clientY;
    if (Math.abs(y - next) > 2) {
      impulse((y - next) * 2);
      y = next;
    }
  }
  function key(e: KeyboardEvent) {
    if (
      e.type === "keyup" &&
      ["arrowup", "arrowdown", "w", "s"].includes(e.key.toLowerCase())
    ) {
      s.direction = 0;
      return;
    }
    if (s.paused || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
    if (e.key === "Escape") skip();
    const code = e.key.toLowerCase(),
      v = ["arrowup", "w"].includes(code)
        ? 1
        : ["arrowdown", "s"].includes(code)
          ? -1
          : 0;
    if (!v) return;

    if (
      (e.target as Element)?.closest(
        "input,select,textarea,button,a,[contenteditable]",
      )
    )
      return;
    e.preventDefault();
    skip();
    s.direction = v;
  }
  function change() {
    stop();
    s.dirty = true;
  }
  el.addEventListener("wheel", wheel, { passive: false });
  el.addEventListener("touchstart", start);
  el.addEventListener("touchmove", move);
  window.addEventListener("keydown", key);
  window.addEventListener("keyup", key);
  window.addEventListener("blur", stop);
  document.addEventListener("visibilitychange", change);
  return () => {
    el.removeEventListener("wheel", wheel);
    el.removeEventListener("touchstart", start);
    el.removeEventListener("touchmove", move);
    window.removeEventListener("keydown", key);
    window.removeEventListener("keyup", key);
    window.removeEventListener("blur", stop);
    document.removeEventListener("visibilitychange", change);
  };
}
