import {composeScene} from "../lib/port-core.mjs";
import assert from "node:assert"; import fs from "node:fs";
const pack=JSON.parse(fs.readFileSync(new URL("../templates/domain-pack.json",import.meta.url)));
const scene=composeScene(pack);
assert.ok(scene && typeof scene==="object");
assert.throws(()=>composeScene({...pack,stations:[]}),/invalid domain pack/);
assert.throws(()=>composeScene(pack,["nope"]),TypeError);
console.log(JSON.stringify({package:"port-scene",result:"PASS",stations:pack.stations?.length??null}));
