import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import { Color, PerspectiveCamera, Vector3, MathUtils } from "three";
import { motion } from "../director";
import { stops, clamp } from "../route";
import { resonate } from "../sound";
import { lightField, curves } from "./light";
import { atmosphere } from "./atmosphere";
import { passage } from "./passage";

type Props = { paused: boolean; fail: () => void };
const rad = MathUtils.degToRad;
const ease = (v: number) => v * v * (3 - 2 * v);
const accent = stops.map((s) => new Color(s.accent));
const pearl = new Color("#ffe3ba");
const blue = new Color("#96e6ff");
function Scene({ fail }: { fail: () => void }) {
  const { gl, camera, scene, setDpr } = useThree();
  const cam = camera as PerspectiveCamera;
  const tick = useRef<(dt: number) => void>(() => {});
  const report = useRef(fail);
  report.current = fail;
  useLayoutEffect(() => {
    const optics = lightField(),
      hardware = passage(),
      air = atmosphere();
    const { pulse, dust } = optics;
    const contact = new Vector3();
    scene.add(optics.root, hardware.root, air.mesh);
    let t = 0,
      px = 0,
      py = 0,
      openingTime = 0,
      started = false;
    let n = 0,
      total = 0,
      low = false,
      stable = 0;
    const scenery = document.querySelector<HTMLElement>(".scenery")!;
    const sparkle = document.querySelector<HTMLElement>(".glint")!;
    const active = () => {
      if (!document.hidden) {
        n = total = 0;
      }
    };
    const lost = (e: Event) => {
      e.preventDefault();
      report.current();
    };
    gl.domElement.addEventListener("webglcontextlost", lost);
    document.addEventListener("visibilitychange", active);
    tick.current = (raw) => {
      if (document.hidden) return;
      const dt = started ? Math.min(raw, 0.06) : 0;
      started = true;
      t += dt;
      const i = motion.index;
      const w = gl.domElement.clientWidth,
        h = gl.domElement.clientHeight;
      if (!w || !h) return;
      const aspect = w / h;
      const portrait = aspect <= 0.8 || (w <= 720 && (w < h || h > 610));
      const dpr = gl.getPixelRatio();
      // Tracking through a die, with an offset vanishing point and level horizon.
      if (motion.opening) openingTime += dt;
      else openingTime = 0;
      const intro = motion.opening && openingTime < 2.85;
      motion.playhead = clamp(motion.playhead + dt / 1.58);
      const u = intro ? clamp(openingTime / 2.85) : motion.playhead;
      const travel = intro ? 1 - (1 - u) ** 2 : ease(u);
      const reverse = motion.from > i && !intro;
      const strength = intro
        ? 0.79 * Math.sin(Math.PI * u) ** 1.4
        : Math.sin(Math.PI * u) ** 1.32;
      const velocity = reverse ? 1 - travel : travel;
      const delta = intro ? -(19 + travel * 15) : 1 - velocity * 35;
      const depth = intro ? delta + 34 : delta + (reverse ? -1 : 34);
      const approach = intro ? 1 - travel : strength;
      px = MathUtils.damp(px, motion.pointerX, 3.8, dt);
      py = MathUtils.damp(py, motion.pointerY, 3.8, dt);
      const dolly = px * 0.061 + 0.021 * Math.sin(t * 0.32);
      const drift = py * -0.04 + 0.016 * Math.cos(t * 0.24);
      cam.position.set(
        dolly + 0.4 * Math.sin(velocity * Math.PI * 2) * approach,
        drift + 0.28 * Math.cos(velocity * Math.PI) * approach,
        depth + 0.075 * Math.sin(t * 0.31),
      );
      cam.fov = 43 + approach * 10;
      const targetX = portrait ? 0.57 : 0.677;
      cam.setViewOffset(
        w,
        h,
        (0.5 - targetX) * w,
        (portrait ? 0.2 : 0.054) * h,
        w,
        h,
      );
      cam.rotation.set(
        -0.08 * approach,
        -0.032 * Math.sin(Math.PI * velocity),
        0.04 * Math.sin(velocity * Math.PI * 2) * approach,
      );

      if (strength > 0.005 && !intro) {
        scenery.style.opacity = String(1 - strength * 0.77);
      } else if (scenery.style.opacity) {
        scenery.style.removeProperty("opacity");
      }
      hardware.root.visible = strength > 0.002;
      hardware.root.position.z = intro ? 34 : reverse ? -1 : 34;
      hardware.uniforms.clock.value = t;
      hardware.uniforms.strength.value = strength * (intro ? 0.35 : 0.95);
      hardware.wires.uniforms.clock.value = t;
      hardware.wires.uniforms.strength.value = strength * 1.44;
      hardware.wires.uniforms.hue.value.set(i === 4 ? "#51c3f5" : "#fb9136");
      hardware.root.rotation.z = 0.15 * Math.sin(i * 2.55) * strength;
      hardware.uniforms.lightColor.value
        .copy(accent[motion.from])
        .lerp(accent[i], travel);
      dust.uniforms.t.value = t;
      dust.uniforms.px.value = dpr * (portrait ? 0.78 : 1);
      dust.uniforms.tint.value.copy(accent[i]).lerp(pearl, 0.26);
      dust.group.geometry.setDrawRange(0, low ? 700 : 1750);
      const scaleH = portrait ? h * 0.61 : h;
      const iw = Math.max(w, (scaleH * 1672) / 941),
        ih = (iw * 941) / 1672;
      const [fx, fy] = stops[i].focus;
      const dx = (w - iw) * fx,
        dy = (scaleH - ih) * (portrait ? 0.45 : fy);
      const fh = 2 * Math.tan(rad(cam.fov) * 0.5);
      const project = (x: number, y: number, z: number, index: number) => {
        pulse.positions.setXYZ(
          index,
          ((x * iw + dx - targetX * w) / h) * z * fh,
          (((portrait ? 0.3 : 0.446) * h - y * ih - dy) / h) * z * fh,
          -z,
        );
      };
      // Moving glints sit on measured circuit traces with a small depth offset.
      air.uniforms.time.value = t;
      air.uniforms.mode.value = i;
      air.uniforms.tint.value.copy(accent[i]);
      air.uniforms.power.value = 1.1;
      air.uniforms.aspect.value = aspect;
      air.uniforms.emitter.value.set(fx, (fy * ih + dy) / h);
      const lit = (1 - strength) ** 4 * ease(clamp(1 - Math.abs(depth) / 1.7));
      pulse.group.visible = lit > 0.05;
      if (pulse.group.visible) {
        const curve = curves[i],
          rate = i === 4 ? 0.11 : 0.19;
        for (let j = 0; j < 128; j++) {
          const strand = Math.floor(j / 32);
          const part =
            (t * rate + 0.194 * strand + 1.18 - (j % 32) * 0.0021) % 1;
          curve.getPoint(part, contact);
          const bend =
            strand === 0
              ? 0
              : Math.sin(part * 6 + strand * 0.7) * 0.006 * strand;
          project(contact.x + bend, contact.y + bend * 0.5, contact.z, j);
          const bright =
            lit *
            (1 - (j % 32) / 32) ** 3 *
            Math.sin(part * Math.PI) *
            (i === 4 ? 0.045 : i === 3 ? 0.18 : 0.66);
          pulse.seeds.setX(j, bright);
          pulse.sizes.setX(j, j % 32 === 0 ? 24 : 3.3);
        }
        for (let j = 128; j < 132; j++) {
          project(fx, fy, 10, j);
          pulse.seeds.setX(
            j,
            (i === 0 || i === 5 || i === 3 ? 0.64 : 0.1) *
              lit *
              (0.83 + 0.17 * Math.sin(t * 1.7)),
          );
          pulse.sizes.setX(j, 50 + (j - 128) * 62);
        }
        pulse.positions.needsUpdate =
          pulse.sizes.needsUpdate =
          pulse.seeds.needsUpdate =
            true;
        pulse.uniforms.px.value = dpr * (portrait ? 0.61 : 1);
        pulse.uniforms.tint.value.copy(i === 4 ? blue : pearl);
      }
      sparkle.style.left = fx * iw + dx + "px";
      sparkle.style.top = fy * ih + dy + "px";
      sparkle.style.opacity = String(
        (0.18 + 0.09 * Math.sin(t * 1.4) + 0.05 * Math.sin(t * 0.7)) * lit,
      );
      resonate(i);
      if (raw > 0 && raw < 0.2) {
        n++;
        total += raw;
        if (n >= 70) {
          const ms = (total * 1000) / n;
          stable = ms < 17.5 ? stable + 1 : 0;
          if (!low && ms > 24) {
            low = true;
            setDpr(0.82);
          } else if (low && stable >= 6) {
            low = false;
            setDpr(1);
          }
          n = total = 0;
        }
      }
    };
    return () => {
      gl.domElement.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", active);
      scene.remove(optics.root, hardware.root, air.mesh);
      air.dispose();
      optics.dispose();
      hardware.dispose();
    };
  }, [cam, gl, scene, setDpr]);
  useFrame((_, dt) => tick.current(dt));
  return null;
}
export default function Stage({ paused, fail }: Props) {
  return (
    <div className="photography">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ near: 0.045, far: 65 }}
        frameloop={paused ? "demand" : "always"}
        gl={{ alpha: true, antialias: true }}
      >
        <Scene fail={fail} />
      </Canvas>
      <div className="glint" />
    </div>
  );
}
