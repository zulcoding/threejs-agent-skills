// port-core 1.2.0 — one shared versioned library for freeze4 four-core.
// Generic builders have NO domain dependency. Motion/effect consume object
// anchors + shared contracts, not a scene parent. Scene consumes domain
// data packs + object + motion. Pure data/state: runs in Node and browser.
export const CORE_VERSION = "1.2.0";
export const DECK_Y = 1.54, TIER_H = 2.59, GATE = 95;
const B = (kind, length, width, height, pivot, anchors, extra={}) =>
  Object.freeze({kind, dimensions:Object.freeze({length,width,height}), pivot,
                 anchors:Object.freeze(anchors), ...extra});
export const BUILDERS = Object.freeze({
  container20: () => B("container20",6.06,2.44,2.59,"bottom-centre",{doorCentre:[3.03,1.295,0]}),
  container40: () => B("container40",12.2,2.44,2.59,"bottom-centre",{doorCentre:[6.1,1.295,0]}),
  cab: () => B("cab",5.40,3.08,3.65,"ground-centre",{fifthWheel:[-1.35,1.39,0]}),
  trailer: () => B("trailer",12.99,2.94,1.54,"ground-centre",{kingpin:[5.9,1.39,0],slotCentre:[0,DECK_Y,0]}),
  truck: () => B("truck",16.40,3.08,4.13,"ground-centre",{slotCentre:[-1.75,DECK_Y,0],deckY:DECK_Y}),
  car: () => B("car",4.58,2.04,1.55,"ground-centre",{}),
  gate: (lanes=1) => B("gate",23.02,lanes*6.5+2.7,9.95,"lane-centre-weighbridge",
                        {deck:18.0,ocrPortalZ:13.5,barrierZ:-7.8},{canopy:false,lanes}),
  spreader: (len=12.2) => B("spreader",len+0.74,3.02,1.43,"centre",
                             {twistlockPlaneY:-0.57,contactPlaneY:-0.35,hangOffsetY:-2.92}),
  rtg: (span=30,carrying=false) => B("rtg",span+2.6,carrying?12.94:9.9,24.38,"ground-centre-legs",{trolleyCentreY:20.6,span,carrying}),
});
export function build(kind, opts={}) {
  const f = BUILDERS[kind];
  if (!f) throw new TypeError(`unknown builder: ${kind}`);
  return kind==="gate" ? f(opts.lanes ?? 1) : kind==="rtg" ? f(opts.span ?? 30, opts.carrying ?? false)
       : kind==="spreader" ? f(opts.length ?? 12.2) : f();
}
export function containerInstances(count, cols=4) {
  if (!Number.isInteger(count) || count < 0) throw new TypeError("count must be non-negative integer");
  const parts = 7; // part templates; draw calls stay ~parts regardless of count
  return {count, drawCalls: count===0?0:parts, naiveMeshes: count*30, // 30/container naive (checks 1440@48); render calls 2405 separate
          matrix: i => { if(i<0||i>=count) throw new RangeError("instance index");
            return {position:[(i%cols)*13, Math.floor(i/(cols*3))*TIER_H, Math.floor(i/cols)%3*3], rotationY:0}; }};
}
// Deterministic piecewise cargo cycle (24s). Pure pose(t).
export const CYCLE = Object.freeze({lock:3, land:17.5, release:18, depart:20.5, end:24, deckY:DECK_Y});
const lerp=(a,b,x)=>a+(b-a)*Math.min(1,Math.max(0,x));
export function pose(t) {
  if (!Number.isFinite(t) || t<0 || t>CYCLE.end) throw new RangeError(`t out of timeline: ${t}`);
  let phase, bottom, truckX=0, spreaderClear=false;
  if (t<CYCLE.lock){phase="lower-to-pick"; bottom=lerp(7.77,5.18,t/CYCLE.lock);}
  else if (t<6){phase="hoist-clear"; bottom=lerp(5.18,10,(t-3)/3);}
  else if (t<12){phase="traverse-safe-height"; bottom=10;}
  else if (t<CYCLE.land){phase="lower-creep-land"; bottom=lerp(10,DECK_Y,(t-12)/5.5);}
  else if (t<CYCLE.release){phase="landed-dwell"; bottom=DECK_Y;}
  else if (t<CYCLE.depart){phase="release-clear"; bottom=DECK_Y; spreaderClear=t>=19.5;}
  else {phase="truck-depart"; bottom=DECK_Y; spreaderClear=true; truckX=lerp(0,30,(t-CYCLE.depart)/3.5);}
  return Object.freeze({t,phase,containerBottomY:bottom,truckX,spreaderClear,
                        locked:t>=CYCLE.lock&&t<CYCLE.release});
}
export function validateDomainPack(pack) {
  const errs=[];
  if (!pack || typeof pack!=="object") return ["pack not object"];
  if (!Array.isArray(pack.stations)||!pack.stations.length) errs.push("stations empty");
  for (const [j,steps] of Object.entries(pack.journeys||{}))
    for (const s of steps) if (!(pack.stations||[]).includes(s)) errs.push(`${j}: unknown station ${s}`);
  const FROZEN_EXPORT=["buffer","common-gate","sar","terminal-gate","yard-rtg","quay"];
  if (JSON.stringify(pack.journeys?.export)!==JSON.stringify(FROZEN_EXPORT))
    errs.push("export journey must equal frozen order buffer>common-gate>sar>terminal-gate>yard-rtg>quay");
  if (pack.phase?.current_canopy !== false) errs.push("current_canopy must be false");
  const hyps=pack.hypotheses||[];
  for (const h of hyps)
    if (!["hypothesis-low","observed"].includes(h.confidence)||h.labelled!==true)
      errs.push(`hypothesis unlabelled: ${h.id}`);
  const ids=hyps.map(h=>h.id);
  if (new Set(ids).size!==ids.length) errs.push("duplicate hypothesis id");
  for (const h of hyps) {
    if (h.id==="quay-west"&&h.confidence!=="observed") errs.push("quay-west must be observed (every row)");
    if (h.id==="terminal-cms-gate"&&h.confidence!=="hypothesis-low") errs.push("terminal-cms-gate must be hypothesis-low (every row)");
  }
  if (!ids.includes("quay-west")) errs.push("quay-west must be present+observed");
  if (!ids.includes("terminal-cms-gate")) errs.push("terminal-cms-gate must be present+hypothesis-low");
  return errs;
}
export function composeScene(domainPack, kinds=["gate","rtg","truck","container40"]) {
  const errs = validateDomainPack(domainPack);
  if (errs.length) throw new Error(`invalid domain pack: ${errs.join("; ")}`);
  return Object.freeze({track:domainPack.track, objects:kinds.map(k=>build(k)),
                        poseAt:t=>pose(t), gate:GATE});
}
export function thinQA(scene, samples=241) {
  const checks=[]; const ok=(n,c)=>checks.push({name:n,pass:!!c});
  ok("gate 95", scene.gate===95);
  const fin=v=>typeof v==="number"&&Number.isFinite(v);
  const vec3=v=>Array.isArray(v)&&v.length===3&&v.every(fin);
  const NAMED={gate:o=>fin(o.anchors.deck)&&fin(o.anchors.ocrPortalZ)&&fin(o.anchors.barrierZ),
    rtg:o=>fin(o.anchors.trolleyCentreY)&&fin(o.anchors.span),
    truck:o=>vec3(o.anchors.slotCentre)&&fin(o.anchors.deckY),
    container40:o=>vec3(o.anchors.doorCentre)};
  ok("objects typed anchors", Array.isArray(scene.objects)&&scene.objects.length>=4&&
     ["gate","rtg","truck","container40"].every(k=>scene.objects.some(o=>o.kind===k))&&
     scene.objects.every(o=>o&&o.dimensions&&
       ["length","width","height"].every(d=>fin(o.dimensions[d])&&o.dimensions[d]>0)&&
       typeof o.pivot==="string"&&o.pivot.length>0&&
       o.anchors&&typeof o.anchors==="object"&&(!NAMED[o.kind]||NAMED[o.kind](o))));
  ok("scene poseAt present", typeof scene.poseAt==="function");
  const ft={cpu_pose_ms_per_frame:null,gpu_frame_ms:null,gpu_note:"not measured; no GPU claim"};
  if (typeof scene.poseAt!=="function") return {passed:checks.filter(c=>c.pass).length,total:checks.length,checks,frame_times:ft};
  const PHASES=["lower-to-pick","hoist-clear","traverse-safe-height","lower-creep-land","landed-dwell","release-clear","truck-depart"];
  let traverseSafe=true,truckHeld=true,deterministic=true,phaseOrder=true,lastPhase=-1,seen=new Set();
  let spreaderOk=true,lockedOk=true,lastTruckX=0,landedOk=true;
  for (let i=0;i<samples;i++){ const t=Math.min(CYCLE.end,i*(CYCLE.end/(samples-1))); const p=scene.poseAt(t);
    const pi=PHASES.indexOf(p.phase);
    if (pi<0||pi<lastPhase) phaseOrder=false; else {lastPhase=pi;seen.add(p.phase);}
    if (p.phase==="traverse-safe-height"&&p.containerBottomY<7.77) traverseSafe=false;
    if (t>=CYCLE.land&&Math.abs(p.containerBottomY-DECK_Y)>=1e-9) landedOk=false;
    if (t<CYCLE.depart&&p.truckX!==0) truckHeld=false;
    if (p.truckX>0&&!p.spreaderClear) spreaderOk=false;
    if (t>=CYCLE.lock&&t<CYCLE.release&&!p.locked) lockedOk=false;
    if (t>=CYCLE.release&&p.locked) lockedOk=false;
    if (t<CYCLE.lock&&p.locked) lockedOk=false;
    if (p.locked&&p.spreaderClear) spreaderOk=false;
    if (!Number.isFinite(p.containerBottomY)||!Number.isFinite(p.truckX)) { truckHeld=false; traverseSafe=false; }
    if (typeof p.locked!=="boolean"||typeof p.spreaderClear!=="boolean") { lockedOk=false; spreaderOk=false; }
    if (p.truckX<0||p.truckX<lastTruckX-1e-9) truckHeld=false;
    lastTruckX=Math.max(lastTruckX,p.truckX);
    if (JSON.stringify(scene.poseAt(t))!==JSON.stringify(p)) deterministic=false; }
  const landPose=scene.poseAt(CYCLE.land), endPose=scene.poseAt(CYCLE.end), clearPose=scene.poseAt(CYCLE.depart-0.1);
  if (scene.poseAt(CYCLE.lock).locked!==true||scene.poseAt(CYCLE.release).locked!==false) lockedOk=false;
  const boundaryDeck=[CYCLE.land,CYCLE.release,CYCLE.depart-0.1,CYCLE.depart,CYCLE.end]
    .every(t=>Math.abs(scene.poseAt(t).containerBottomY-DECK_Y)<1e-9);
  ok("landed bottom==deck 1.54 land..end (sample-independent)", landedOk&&boundaryDeck);
  ok("phase sequence valid+complete", phaseOrder&&seen.size===PHASES.length);
  ok("traverse only safe height", traverseSafe);
  ok("truck held until depart, moves by end", truckHeld&&endPose.truckX>0);
  ok("spreader clear before truck moves", spreaderOk&&clearPose.spreaderClear===true&&landPose.spreaderClear===false);
  ok("locked lock..release, released after", lockedOk);
  ok("pose deterministic", deterministic);
  const t0=performance.now(); for(let i=0;i<1000;i++) scene.poseAt(i%24);
  ft.cpu_pose_ms_per_frame=(performance.now()-t0)/1000;
  return {checks, passed:checks.filter(c=>c.pass).length, total:checks.length, frame_times:ft};
}
