import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { profile } from "../src/profile";
import { stops, station, linkTo, imageOf, groups } from "../src/route";
import { curves } from "../src/world/light";
test("all content and supplied destinations", () => {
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
test("all six chapter addresses and image variants", () => {
  assert.equal(stops.length, 6);
  for (const [i, chapter] of stops.entries()) {
    assert.equal(station(linkTo(i).slice(1)), i);
    for (const variant of ["", "-small", "-thumb"])
      assert(existsSync("public" + imageOf(i, variant)));
    for (const [, to] of chapter.links)
      if (to.startsWith("project/"))
        assert(profile.projects.some((p) => "project/" + p.id === to));
  }
});
test("optical paths stay in front of lens at rest", () => {
  assert.equal(curves.length, stops.length);
  for (const curve of curves) {
    for (const v of curve.getPoints(100)) {
      assert(Number.isFinite(v.x + v.y + v.z));
      assert(v.z > 0.1);
    }
  }
});
