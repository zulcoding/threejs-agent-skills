import {composeScene,thinQA} from "../lib/port-core.mjs";
import assert from "node:assert"; import fs from "node:fs";
const pack=JSON.parse(fs.readFileSync(new URL("../templates/domain-pack.json",import.meta.url)));
const scene=composeScene(pack); const qa=thinQA(scene);
assert.equal(qa.passed,qa.total,JSON.stringify(qa.checks));
assert.equal(qa.frame_times.gpu_frame_ms,null);
assert.throws(()=>composeScene({...pack,stations:[]}),/invalid domain pack/);
assert.throws(()=>composeScene(pack,["nope"]),TypeError);
console.log(JSON.stringify({package:"port-scene",result:"PASS",qa:`${qa.passed}/${qa.total}`,frame_times:qa.frame_times}));
