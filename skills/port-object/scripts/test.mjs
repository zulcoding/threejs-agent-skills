import {build,containerInstances,CORE_VERSION} from "../lib/port-core.mjs";
import assert from "node:assert";
assert.equal(CORE_VERSION,"1.2.0");
assert.deepEqual(build("container40").dimensions,{length:12.2,width:2.44,height:2.59});
assert.equal(build("truck").anchors.deckY,1.54);
assert.equal(build("gate",{lanes:4}).canopy,false);
assert.equal(build("gate",{lanes:4}).anchors.deck,18.0);
const inst=containerInstances(48); assert.equal(inst.drawCalls,7); assert.equal(inst.naiveMeshes,1440);
assert.throws(()=>build("nope"),TypeError); assert.throws(()=>containerInstances(-1),TypeError);
assert.throws(()=>inst.matrix(48),RangeError);
import fs from "node:fs"; import crypto from "node:crypto";
const src=fs.readFileSync(new URL("../fixture/objects.js",import.meta.url));
assert.equal(crypto.createHash("sha256").update(src).digest("hex"),
  "f0ba47c51ceb6e8acfec2c6634e7276af19b0df0fea378d497cdd4e0c10fcfb0");
for (const fn of ["createCab","createTrailer","createTruck","createContainer20","createContainer40","createCar","createGate","createSpreader","createRTG","createContainerInstances"])
  assert.ok(src.includes(fn),`fixture missing ${fn}`);
const checks=JSON.parse(fs.readFileSync(new URL("../fixture/checks.json",import.meta.url)));
assert.equal(checks.allPass,true); assert.equal(checks.asserts.length,32);
assert.ok(checks.asserts.every(a=>a.pass));
// envelope parity: port-core pure-data dims == fixture declared dims (Gemini P2)
const parity={trailer:[12.99,2.94,1.54],car:[4.58,2.04,1.55],gate:[23.02,null,9.95]};
for(const [k,[l,w,h]] of Object.entries(parity)){const d=build(k).dimensions;
  assert.equal(d.length,l,`${k} length parity`); if(w)assert.equal(d.width,w,`${k} width parity`);
  assert.equal(d.height,h,`${k} height parity`);}
// parse checks.json declared envelopes (not substring) and compare parity
const declared={}; for(const a of checks.asserts){const m=a.name.match(/^(\w+) envelope = declared/);
  if(m&&a.detail&&a.detail.declared)declared[m[1]]=a.detail.declared;}
for(const k of ["trailer","car","gate"]){const d=build(k).dimensions;
  assert.deepEqual({length:d.length,width:d.width,height:d.height},declared[k],`${k} checks parity`);}
assert.equal(build("rtg",{carrying:true}).dimensions.width,declared.rtg.width,"rtg carrying width parity");
assert.equal(build("rtg").dimensions.width,9.9,"rtg unladen width");
console.log(JSON.stringify({package:"port-object",result:"PASS",builders:9,instances:48,drawCalls:7,fixture_checks:"32/32"}));
