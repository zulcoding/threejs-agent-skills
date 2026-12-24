import {validateDomainPack} from "../lib/port-core.mjs";
import assert from "node:assert"; import fs from "node:fs";
const pack=JSON.parse(fs.readFileSync(new URL("../templates/domain-pack.json",import.meta.url)));
assert.deepEqual(validateDomainPack(pack),[]);
assert.ok(validateDomainPack({...pack,phase:{current_canopy:true}}).length>0);
assert.ok(validateDomainPack({...pack,hypotheses:[{id:"quay-west",confidence:"high",labelled:false}]}).length>0);
assert.ok(validateDomainPack({stations:[],journeys:{},phase:{current_canopy:false}}).length>0);
console.log(JSON.stringify({package:"port-domain",result:"PASS",track:pack.track,negatives:3}));
