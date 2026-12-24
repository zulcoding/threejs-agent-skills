import {pose,CYCLE} from "../lib/port-core.mjs";
import assert from "node:assert";
assert.equal(pose(CYCLE.land).containerBottomY,1.54);
assert.equal(pose(9).phase,"traverse-safe-height"); assert.ok(pose(9).containerBottomY>=7.77);
assert.equal(pose(20).truckX,0); assert.ok(pose(24).truckX>0);
assert.deepEqual(pose(6),pose(6));
for(let i=0;i<=240;i++){const p=pose(i/10); if(p.t<CYCLE.depart) assert.equal(p.truckX,0);}
assert.throws(()=>pose(-1),RangeError); assert.throws(()=>pose(25),RangeError); assert.throws(()=>pose(NaN),RangeError);
console.log(JSON.stringify({package:"port-motion",result:"PASS",samples:241,negatives:3}));
