import { resonate } from "../sound";
import { exhibits } from "./exhibits";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import * as T from "three";
import { kit, lighting, dispose, V } from "./materials";
import { engineer } from "./engineer";
import { bench, ease } from "./intro";
import { landscape, point, heading } from "./route";
import { state as s, step } from "../director";
import { end, stops, nearest, clamp } from "../route";
function Scene() {
  const { gl, camera, scene, setDpr } = useThree(),
    cam = camera as T.PerspectiveCamera;
  const run = useRef<(dt: number) => void>(() => {});
  useLayoutEffect(() => {
    const clear = lighting(scene, gl);
    const key = scene.getObjectByName("key") as T.DirectionalLight;
    const k = kit(),
      human = engineer(k),
      outer = bench(k),
      world = landscape(k),
      rooms = exhibits(k);
    world.g.add(rooms.root);
    const fog = new T.FogExp2("#536674", 0.038);
    scene.fog = fog;
    scene.background = fog.color;
    const shoulder = new T.PointLight("#ffae62", 2, 2.2);
    scene.add(human.root, outer.g, world.g, shoulder);
    const ui = document.querySelector<HTMLElement>(".plaque")!,
      trace = document.querySelector<HTMLElement>(".trace")!;
    const p = new V();
    const shutter = document.querySelector<HTMLElement>(".shutter")!;
    const wave = k.mesh(world.g, k.mat.amber, 0, 0, 0, 3.6, 0.012, 0.082);
    const fogs = [
      "#516875",
      "#725f4f",
      "#203d54",
      "#433e37",
      "#225765",
      "#77401d",
    ].map((c) => new T.Color(c));
    const offset = new V(-4, 7, -3);
    const line = document.querySelector<SVGLineElement>(".leader line")!;
    const leader = line.ownerSVGElement!;
    const hero = document.querySelector<HTMLElement>(".hero");
    let good = 0,
      frames = 0,
      elapsed = 0,
      started = false;
    run.current = (raw) => {
      if (document.hidden || (s.paused && !s.dirty)) return;
      if (started) step(Math.min(raw, 0.05));
      s.dirty = false;
      if (!started) {
        started = true;
        requestAnimationFrame(() => {
          s.ready = true;
          s.notify();
        });
      }
      const d = s.distance,
        t = s.intro,
        mobile = cam.aspect < 0.85;
      resonate(nearest(d), t);
      cam.fov = mobile ? 59 : 49;
      cam.near = t < 3.3 ? 0.001 : 0.08;
      outer.g.visible = t < 3.3;
      world.g.visible = !outer.g.visible;
      shoulder.visible = world.g.visible;
      shutter.style.opacity = String(
        ease(t, 3.115, 3.215) - ease(t, 3.31, 3.445),
      );
      shutter.style.backgroundPosition =
        "50% " + ease(t, 3.05, 3.5) * 100 + "%";
      wave.visible = t >= 3.67 && t < 4.5;
      const stride = ease(t, 3.67, 4.5) * 14;
      wave.position.copy(point(stride, 0, 0.021));
      wave.rotation.y = heading(stride);
      let signVisible = false;
      const heroNow = hero?.isConnected
        ? hero
        : document.querySelector<HTMLElement>(".hero");
      if (heroNow) heroNow.style.opacity = t > 0.87 ? "0" : "1";
      if (t < 3.3) {
        fog.color.set("#131b24");
        fog.density = 0.49;
        outer.update(t, cam, human);
      } else {
        const i = nearest(d),
          near = clamp(1 - Math.abs(stops[i].at - d) / 6);
        const pair = Math.floor(d / 18);
        fog.color
          .copy(fogs[pair])
          .lerp(fogs[Math.min(pair + 1, 5)], ease(d % 18, 5, 13));
        fog.density = 0.042;
        const land = ease(t, 3.3, 3.69),
          settle = ease(t, 3.35, 4.5),
          bend = ease(t, 3.61, 3.78) - ease(t, 3.79, 4.32);
        human.root.scale.setScalar(1);
        human.root.position.copy(point(d, 0, 3.6 * (1 - land)));
        human.shadow.visible = land > 0.91;
        human.pose(
          s.time,
          s.phase,
          Math.abs(s.speed),
          heading(d) + s.yaw,
          -near * 0.56,
          bend,
          1 - land,
        );
        shoulder.position.copy(point(d, -0.29, 1.58));
        world.update(d, s.time, s.low);
        rooms.update(d, s.time, s.low);
        const a = heading(d),
          dist =
            (mobile ? 5.94 : 6.25) + 0.54 * Math.sin((d * Math.PI) / 18) ** 2,
          off = (mobile ? 0.43 : 0.82) + 0.13 * Math.sin(d * 0.37);
        cam.position.copy(
          point(d, off + Math.sin(a) * dist, 2.02 + (1 - settle) * 5.4),
        );
        cam.position.z += Math.cos(a) * (dist - 2 * (1 - settle));
        cam.lookAt(
          point(d + 2, off, 1.23 + 3.6 * (1 - land) - (1 - settle) * 0.81),
        );
        cam.updateProjectionMatrix();
        cam.updateMatrixWorld();
        trace.style.setProperty("--progress", (d / end) * 100 + "%");
        if (t >= 4.5 && s.active >= 0) {
          const anchor = world.poles[s.active];
          p.copy(anchor.position);
          p.y = 1.93;
          p.project(cam);
          const w = gl.domElement.clientWidth,
            h = gl.domElement.clientHeight;
          if (p.z < 1 && p.x < 1.5 && p.x > -0.9 && p.y > -1 && p.y < 1) {
            signVisible = true;
            const half = Math.min(w * 0.43, 159);
            const left = clamp(((p.x + 1) * w) / 2, half + 10, w - half - 12);
            ui.style.left = left + "px";
            const top = mobile
              ? 0.31 * h
              : clamp((1 - p.y) / 2 - 0.083, 0.28, 0.46) * h;
            ui.style.top = top + "px";

            line.setAttribute(
              "x1",
              String(w / h > 1 && h <= 530 ? w * 0.76 : left),
            );
            line.setAttribute(
              "y1",
              String(w / h > 1 && h <= 530 ? h * 0.45 : top),
            );
            line.setAttribute("x2", String(((1 + p.x) * w) / 2));
            line.setAttribute("y2", String(((1 - p.y) * h) / 2));
          }
        }
      }
      if (ui.hidden === signVisible) {
        ui.hidden = !signVisible;
        leader.style.visibility = signVisible ? "visible" : "hidden";
      }
      key.target.position.copy(human.root.position);
      key.position.copy(human.root.position).add(offset);
      key.shadow.autoUpdate = true;
      if (s.low && frames % 3 === 0) gl.shadowMap.needsUpdate = true;
      cam.updateProjectionMatrix();
      if (++frames >= 75) {
        const ms = (elapsed * 1000) / frames;
        good = ms < 17 ? good + 1 : 0;
        if (ms > 23 && !s.low) {
          s.low = true;
          setDpr(0.8);
          gl.shadowMap.autoUpdate = false;
          gl.shadowMap.needsUpdate = true;
        } else if (good >= 5 && s.low) {
          s.low = false;
          setDpr(1);
          gl.shadowMap.autoUpdate = true;
        }
        frames = elapsed = 0;
      }
      elapsed += raw;
    };
    const lost = (e: Event) => {
      e.preventDefault();
      s.fail();
    };
    gl.domElement.addEventListener("webglcontextlost", lost);
    return () => {
      gl.domElement.removeEventListener("webglcontextlost", lost);
      clear();
      dispose(scene);
      scene.clear();
    };
  }, [cam, gl, scene, setDpr]);
  useFrame((_, dt) => run.current(dt));
  return null;
}
export default function Stage() {
  return (
    <Canvas
      frameloop={s.paused ? "demand" : "always"}
      shadows="percentage"
      dpr={[1, 1.35]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ near: 0.002, far: 110 }}
      fallback={<span>3D unavailable</span>}
    >
      <Scene />
    </Canvas>
  );
}
