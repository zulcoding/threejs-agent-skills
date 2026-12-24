import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { composeScene } from "../skills/port-scene/lib/port-core.mjs";
import { thinQA } from "../skills/port-qa/lib/port-core.mjs";
const pack = JSON.parse(readFileSync(new URL("../skills/port-scene/templates/domain-pack.json", import.meta.url)));
const scene = composeScene(pack);
assert.deepEqual(scene.objects.map(o=>o.kind), ["gate","rtg","truck","container40"], "default object kinds");
const qa = thinQA(scene);
assert.equal(qa.passed, qa.total, "shipped scene must pass shipped thinQA: " + JSON.stringify(qa.checks));
// shared port-core copies must stay byte-identical across the 4 skills
const cores = ["port-object","port-motion","port-scene","port-qa"].map(
  d => readFileSync(new URL(`../skills/${d}/lib/port-core.mjs`, import.meta.url), "utf8"));
assert.ok(cores.every(c => c === cores[0]), "port-core copies diverged");
console.log(JSON.stringify({cross:"scene->qa",qa:`${qa.passed}/${qa.total}`,core_copies:"identical"}));
