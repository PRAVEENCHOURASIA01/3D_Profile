import test from "node:test";
import assert from "node:assert/strict";
import { profile } from "../src/profile";
import { integrate, nearest, stops, end, groups } from "../src/route";
import { point } from "../src/world/route";

test("snapshot and all exhibit targets", () => {
  const ids = new Set(profile.projects.map((p) => p.id));
  assert.deepEqual(
    [ids.size, profile.experience.length, profile.achievements.length],
    [15, 5, 5],
  );
  for (const id of groups.flat()) assert(ids.has(id));
  for (const item of profile.projects)
    for (const link of [item.github, item.demo])
      if (link) assert.equal(new URL(link).protocol, "https:");
});
test("bounded travel and symmetric braking within 200 ms", () => {
  for (const hz of [24, 30, 60, 120]) {
    for (const direction of [1, -1]) {
      let pos = 40,
        speed = 0;
      for (let i = 0; i < hz; i++)
        ({ pos, speed } = integrate(pos, speed, direction * 1.78, 1 / hz));
      assert(Math.abs(pos - 40 - 1.72 * direction) < 0.05);
      for (let i = 0; i < hz * 0.2; i++)
        ({ pos, speed } = integrate(pos, speed, 0, 1 / hz));
      assert(Math.abs(speed) < 0.02);
    }
  }
  assert.equal(integrate(end, 2, 2, 1 / 30).pos, end);
  assert.equal(integrate(0, -2, -2, 1 / 30).pos, 0);
});
test("continuous arc-length sampling and unique stations", () => {
  for (const [i, station] of stops.entries())
    assert.equal(nearest(station.at), i);
  for (let d = 0.1; d < end; d += 0.1)
    assert(Math.abs(point(d).distanceTo(point(d - 0.1)) - 0.1) < 0.005);
});
