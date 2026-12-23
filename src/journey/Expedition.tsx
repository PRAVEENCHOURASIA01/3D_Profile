import * as T from "three";
import { useLayoutEffect, useRef, type RefObject } from "react";
import { resonate } from "../sound";
import { clamp, stops } from "../route";
import { lightField } from "../world/light";
import { lens } from "./lens";
import { hardware } from "./hardware";
import { surfaces } from "./surfaces";
import { Drive, nearest, span } from "./drive";

type Props = {
  drive: Drive;
  plaque: RefObject<HTMLAnchorElement | null>;
  pick: RefObject<(x: number, y: number) => boolean>;
  onStation: (i: number) => void;
  fail: () => void;
};

export default function Expedition({
  drive,
  plaque,
  pick,
  onStation,
  fail,
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const report = useRef(fail);
  report.current = fail;
  useLayoutEffect(() => {
    const node = canvas.current!;
    const film = node.closest("main")!;
    const contextLost = (e: Event) => {
      e.preventDefault();
      report.current();
    };
    node.addEventListener("webglcontextlost", contextLost);
    const renderer = new T.WebGLRenderer({
      canvas: node,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(45, 1, 0.045, 60);
    const glass = lens();
    const finish = surfaces(() => report.current()),
      { uniforms } = finish;
    const gpu = hardware(finish.materials);
    const lights = lightField(),
      { dust } = lights;
    const cast = new T.Raycaster(),
      pointer = new T.Vector2(),
      point = new T.Vector3();
    const hits: T.Intersection[] = [];
    const ember = new T.Color("#ffce94"),
      ice = new T.Color("#99deff");
    scene.add(gpu.root, dust.group);
    let w = 0,
      h = 0,
      station = -1,
      canPick = false,
      hot = false;
    let scale = 1,
      frames = 0,
      ms = 0,
      healthy = 0,
      tex = 1;
    let time = 0,
      last = 0,
      gazeX = 0,
      gazeY = 0,
      focus = 0,
      frame = 0,
      dirty = true;
    const resize = () => {
      dirty = true;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    const test = (x: number, y: number) => {
      if (!canPick || station < 0) return false;
      pointer.set((x / w) * 2 - 1, 1 - (2 * y) / h);
      cast.setFromCamera(pointer, camera);
      hits.length = 0;
      cast.intersectObject(gpu.sectors[station].body, true, hits);
      return hits.length > 0;
    };
    pick.current = test;
    function render(now: number) {
      frame = requestAnimationFrame(render);
      // On a warm route switch the canvas mounts before its sibling link.
      const marker = plaque.current;
      if (!marker || document.hidden || drive.paused) {
        last = 0;
        return;
      }
      const elapsed = last ? now - last : 0;
      const dt = Math.min(0.06, elapsed * 0.001);
      last = now;
      if (dirty) {
        w = node.clientWidth;
        h = node.clientHeight;
        if (!w || !h) return;
        const overflow = film.scrollHeight > film.clientHeight + 1;
        film.style.touchAction = overflow ? "pan-y pinch-zoom" : "";
        dirty = false;
        tex =
          scale *
          Math.min(
            devicePixelRatio,
            w < h ? 1.75 : 1.35,
            Math.sqrt(2300000 / (w * h)),
          );
        renderer.setPixelRatio(tex);
        renderer.setSize(w, h, false);
        glass.resize(node.width, node.height);
      }
      drive.advance(dt);
      if (!drive.quiet) time += dt;
      const path = drive.distance;
      const portrait = w / h <= 0.8 || (w <= 720 && h >= w);
      const nearestStop = nearest(path);
      const offset = path - nearestStop * span;
      const distance = Math.abs(offset);
      const fade = T.MathUtils.smoothstep(distance, 2.3, 7.8);
      if (station !== nearestStop) {
        station = nearestStop;
        onStation(station);
        film.style.setProperty("--accent", stops[station].accent);
        resonate(station);
        canPick = false;
      }
      const view = gpu.sectors[station];
      drive.intro = Math.max(0, drive.intro - dt / 2.45);
      const swoop = drive.intro ** 3;
      gazeX = T.MathUtils.damp(gazeX, drive.quiet ? 0 : drive.x, 4.2, dt);
      gazeY = T.MathUtils.damp(gazeY, drive.quiet ? 0 : drive.y, 4.2, dt);
      const bend = 0.49 * Math.sin((path * Math.PI) / span) ** 2;
      camera.position.set(
        -bend - 0.12 + gazeX * 0.155,
        1.53 +
          swoop * 2.46 +
          0.013 * Math.sin(time * 0.7) +
          0.016 * Math.sin(path * 1.8),
        -path + 5 * swoop,
      );
      camera.fov = (portrait ? 61 : 44) + swoop * 8;
      const yaw = portrait
        ? -0.34 * (1 - fade)
        : -0.073 - 0.23 * Math.max(0, 1.54 - w / h);
      camera.rotation.set(
        -0.029 - 0.245 * swoop - gazeY * 0.067,
        yaw - gazeX * (portrait ? 0.12 : 0.108),
        -0.032 * swoop,
        "YXZ",
      );
      camera.setViewOffset(w, h, 0, (portrait ? 0.145 : 0) * h, w, h);
      camera.updateMatrixWorld();
      for (let i = 0; i < gpu.sectors.length; i++) {
        const sector = gpu.sectors[i],
          rel = i * span - path;
        sector.shells.visible = rel > -13 && rel < 38;
        sector.mount.visible = rel > -7 && rel < 28;
        if (sector.mount.visible)
          sector.animate(time, i === station ? focus : 0);
      }
      gpu.backdrop.position.copy(camera.position);
      const zone = path / span,
        n = Math.floor(zone),
        blend = T.MathUtils.smoothstep(zone - n, 0.22, 0.78);
      const cooling = [0, 0.05, 1, 0.05, 1, 0, 0];
      const cold = T.MathUtils.lerp(cooling[n], cooling[n + 1], blend);
      uniforms.cold.value = cold;
      uniforms.time.value = time;
      uniforms.sun.value
        .set(0.063 + Math.sin(path * 0.175) * 0.06, 0.146 + 0.064 * cold, -1)
        .normalize();
      dust.uniforms.tint.value.copy(ember).lerp(ice, cold);
      dust.uniforms.t.value = time;
      dust.uniforms.px.value = tex;
      dust.group.geometry.setDrawRange(0, scale < 0.8 ? 700 : 1750);
      view.body.updateWorldMatrix(true, true);
      point.copy(view.mount.position);
      point.y = 0.54;
      point.project(camera);
      const x = w * (0.5 + 0.5 * point.x),
        y = h * (0.5 - 0.5 * point.y);
      const padding = canPick ? 0 : 0.26;
      canPick =
        offset >= -5 + padding &&
        offset <= 2.2 - padding &&
        point.z < 1 &&
        swoop < 0.34 &&
        x > (portrait ? 0.18 : 0.49) * w &&
        x < 0.975 * w &&
        y < h * (portrait ? 0.55 : 0.89);
      if (canPick) {
        marker.hidden = false;
        const left = clamp(
          x - marker.offsetWidth / 2,
          14,
          w - marker.offsetWidth - 14,
        );
        marker.style.transform =
          "translate3d(" +
          Math.round(left) +
          "px," +
          Math.round(y - 12) +
          "px,0)";
      } else marker.hidden = true;
      const over =
        canPick &&
        (drive.focus || test(((drive.x + 1) * w) / 2, ((drive.y + 1) * h) / 2));
      if (over !== hot) {
        hot = over;
        marker.classList.toggle("hot", hot);
        node.style.cursor = hot ? "pointer" : "";
      }
      focus = T.MathUtils.damp(focus, hot ? 1 : 0, 7, dt);
      uniforms.focus.value = focus;
      if (scale > 0.76 && renderer.capabilities.maxSamples >= 4)
        glass.render(renderer, scene, camera, clamp(5.6 - offset, 4, 7), time);
      else renderer.render(scene, camera);
      if (!node.classList.contains("live")) node.classList.add("live");
      if (elapsed > 0 && elapsed < 250) {
        frames++;
        ms += elapsed;
        if (frames >= 70) {
          healthy = ms / frames < 17.6 ? healthy + 1 : 0;
          if (ms / frames > 23 && scale > 0.64) {
            scale -= 0.15;
            dirty = true;
          } else if (healthy >= 6 && scale < 1) {
            scale = Math.min(1, scale + 0.15);
            healthy = 0;
            dirty = true;
          }
          frames = ms = 0;
        }
      }
    }
    frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      node.removeEventListener("webglcontextlost", contextLost);
      glass.dispose();
      lights.dispose();
      gpu.dispose();
      finish.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      film.style.removeProperty("--accent");
      film.style.removeProperty("touch-action");
    };
  }, [drive, plaque, pick, onStation]);
  return <canvas ref={canvas} />;
}
