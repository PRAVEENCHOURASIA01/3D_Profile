import { clamp, stops } from "../route";

export const span = 16;
export const end = (stops.length - 1) * span;
export const nearest = (z: number) => Math.round(clamp(z, 0, end) / span);
export const stepTo = (z: number, direction: number) =>
  clamp(
    (direction > 0
      ? Math.floor((z + 0.5) / span) + 1
      : Math.ceil((z - 0.5) / span) - 1) * span,
    0,
    end,
  );

export class Drive {
  distance = 0;
  target = 0;
  held = 0;
  x = 0;
  y = 0;
  intro = 1;
  focus = false;
  paused = false;
  quiet = false;
  flip = false;
  private glide: { from: number; elapsed: number; duration: number } | null =
    null;
  move(by: number) {
    if (this.paused) return;
    this.intro = 0;
    if (this.glide) this.target = this.distance;
    this.glide = null;
    if ((this.target - this.distance) * by < 0) this.target = this.distance;
    this.target = clamp(
      this.distance + clamp(this.target + by - this.distance, -2.7, 2.7),
      0,
      end,
    );
    if (this.quiet) this.distance = this.target;
  }
  stop() {
    this.held = 0;
    this.target = this.distance;
    this.glide = null;
  }
  seek(to: number) {
    if (this.paused) return;
    this.stop();
    this.intro = 0;
    this.target = clamp(to, 0, end);
    if (this.quiet) this.distance = this.target;
    else
      this.glide = {
        from: this.distance,
        elapsed: 0,
        duration: Math.max(
          0.42,
          Math.sqrt(Math.abs(this.target - this.distance)) * 0.485,
        ),
      };
  }
  advance(dt: number) {
    if (this.paused) return;
    if (this.held) this.move(this.held * dt * 7.6);
    if (this.glide) {
      const g = this.glide;
      g.elapsed += dt;
      const t = clamp(g.elapsed / g.duration);
      this.distance = g.from + (this.target - g.from) * (t * t * (3 - 2 * t));
      if (t === 1) this.glide = null;
    } else {
      this.distance += (this.target - this.distance) * (1 - Math.exp(-22 * dt));
      if (Math.abs(this.target - this.distance) < 0.003)
        this.distance = this.target;
    }
  }
}

export function controls(
  el: HTMLElement,
  drive: Drive,
  pick: (x: number, y: number) => boolean,
) {
  let swallowTap = false;
  let drag:
    | {
        x: number;
        y: number;
        start: number;
        id: number;
        moved: boolean;
        control: boolean;
      }
    | undefined;
  function wheel(e: WheelEvent) {
    if (
      e.ctrlKey ||
      e.altKey ||
      e.shiftKey ||
      e.metaKey ||
      Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
      el.scrollHeight > el.clientHeight + 1
    )
      return;
    const delta =
      e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 480 : 1);
    drive.move((drive.flip ? 1 : -1) * delta * 0.014);
  }
  function key(e: KeyboardEvent) {
    if (
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      (e.target as Element).closest(
        "input,button,a,select,textarea,[contenteditable]",
      )
    )
      return;
    const k = e.key.toLowerCase();
    const d = ["w", "arrowup"].includes(k)
      ? 1
      : ["s", "arrowdown"].includes(k)
        ? -1
        : 0;
    if (d) drive.held = d;
    else if (k === "arrowright" || k === "arrowleft") {
      if (!e.repeat)
        drive.seek(stepTo(drive.distance, k === "arrowright" ? 1 : -1));
    } else if (k === "home" || k === "end") drive.seek(k === "home" ? 0 : end);
    else if (k === "escape") drive.stop();
    else return;
    e.preventDefault();
  }
  function up(e: KeyboardEvent) {
    if (["w", "s", "arrowup", "arrowdown"].includes(e.key.toLowerCase()))
      drive.held = 0;
  }
  function press(e: PointerEvent) {
    if (!e.isPrimary) {
      drag = undefined;
      return;
    }
    swallowTap = false;
    const control = !!(e.target as Element).closest("a,button,dialog");
    if (
      e.button !== 0 ||
      (control && e.pointerType !== "touch") ||
      el.scrollHeight > el.clientHeight + 1
    )
      return;
    drag = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
      control,
      start: e.clientY,
      moved: false,
    };
  }
  function slide(e: PointerEvent) {
    if (!e.isPrimary) return;
    if (drag && e.pointerId === drag.id) {
      drag.moved ||=
        Math.abs(e.clientY - drag.start) > 5 ||
        Math.abs(e.clientX - drag.x) > 6;
      if (drag.moved) {
        drive.move(
          ((drag.y - e.clientY) * span) / Math.max(385, innerHeight * 0.64),
        );
        drive.x = clamp(((e.clientX - drag.x) / innerWidth) * 2, -1, 1);
        drag.y = e.clientY;
      }
    } else if (e.pointerType === "mouse") {
      if ((e.target as Element).closest("header,footer,.actions")) {
        drive.x = drive.y = 0;
        return;
      }
      drive.x = (e.clientX / innerWidth) * 2 - 1;
      drive.y = (e.clientY / innerHeight) * 2 - 1;
    }
  }
  function release(e: PointerEvent) {
    swallowTap = !!drag?.moved;
    if (
      drag &&
      !drag.control &&
      !drag.moved &&
      e.pointerId === drag.id &&
      pick(e.clientX, e.clientY)
    ) {
      el.querySelector<HTMLAnchorElement>(".inspect")?.click();
    }
    drag = undefined;
  }
  function blockDragClick(e: MouseEvent) {
    if (swallowTap && e.detail > 0) {
      swallowTap = false;
      e.preventDefault();
      e.stopPropagation();
    }
  }
  function reset() {
    drag = undefined;
    drive.stop();
  }
  el.addEventListener("click", blockDragClick, true);
  el.addEventListener("wheel", wheel, { passive: true });
  el.addEventListener("pointerdown", press);
  window.addEventListener("pointermove", slide);
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", reset);
  window.addEventListener("keydown", key);
  window.addEventListener("keyup", up);
  window.addEventListener("blur", reset);
  document.addEventListener("visibilitychange", reset);
  return () => {
    reset();
    el.removeEventListener("click", blockDragClick, true);
    el.removeEventListener("wheel", wheel);
    el.removeEventListener("pointerdown", press);
    window.removeEventListener("pointermove", slide);
    window.removeEventListener("pointerup", release);
    window.removeEventListener("pointercancel", reset);
    window.removeEventListener("keydown", key);
    window.removeEventListener("keyup", up);
    window.removeEventListener("blur", reset);
    document.removeEventListener("visibilitychange", reset);
  };
}
