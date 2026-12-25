#!/usr/bin/env python3
"""Strict validator: typed declarative predicates (no eval), strict schema,
minimum invariants, versioned dependency-graph resolution, citation vs
runtime URL distinction."""
import json, pathlib, re, sys
root = pathlib.Path(sys.argv[1] if len(sys.argv)>1 else ".").resolve()
errors=[]; checks=0
def ok(c,m):
    global checks; checks+=1
    if not c: errors.append(m)
skill=(root/"SKILL.md").read_text(encoding="utf-8") if (root/"SKILL.md").exists() else ""
fm=skill.split("---",2)[1] if skill.count("---")>=2 else ""
meta={}
for line in fm.splitlines():
    if ":" in line: k,v=line.split(":",1); meta[k.strip()]=v.strip()
for f in ("name","version","description","depends_on","freeze"): ok(f in meta,f"frontmatter missing {f}")
ok(meta.get("version",'"').strip('"')=="1.2.0","version != 1.2.0")
deps=[d.strip() for d in meta.get("depends_on","[]").strip("[]").split(",") if d.strip()]
registry=json.loads((root/"registry.json").read_text()) if (root/"registry.json").exists() else {}
ok(registry.get("graph_version")=="1.2.0","registry graph_version != 1.2.0")
for d in deps:
    ok(d in registry.get("packages",{}),f"depends_on unresolved: {d}")
    if d in registry.get("packages",{}):
        ok(registry["packages"][d]["version"]=="1.2.0",f"dependency version mismatch: {d}")
ok("gate 95" in skill and "HOLD" in skill,"gate95/HOLD wording missing")
ok("76" in skill,"Patimban latest 76 missing")
refs=sorted((root/"references").glob("*.md")); ok(len(refs)>=2,"need >=2 references")
for r in refs: ok(f"references/{r.name}" in skill,f"unlinked reference {r.name}")
# invariants run PER template file: merging would let spec.json overwrite
# domain-spec.json invariants and silently skip domain checks (Sol P2)
spec={}; inv=[]
for t in sorted((root/"templates").glob("*.json")):
    try: doc=json.loads(t.read_text())
    except Exception as e: errors.append(f"bad JSON {t.name}: {e}"); continue
    if "freeze_version" in doc or t.name.endswith("spec.json"):
        ok(isinstance(doc.get("invariants"),list),f"template {t.name} invariants key missing/not list")
    if isinstance(doc.get("invariants"),list):
        ok(len(doc["invariants"])>=4,f"template {t.name} invariants <4 (pooled minimum not enough)")
        for i in doc["invariants"]: inv.append((t.name,doc,i))
    if "freeze_version" in doc: spec=doc
ok(spec.get("freeze_version")=="1.2.0","template freeze_version")
if list((root/"references").glob("domain-*.md")):
    ds=root/"templates/domain-spec.json"
    ok(ds.exists(),"domain-spec.json required when domain references ship")
    if ds.exists():
        preds={i.get("name"):(i.get("field"),i.get("op"),i.get("value")) for i in json.loads(ds.read_text()).get("invariants",[]) if isinstance(i,dict)}
        REQUIRED={"gate":("gate","eq",95),"patimban 76":("patimban_latest","eq",76),
                  "kalibaru dot":("kalibaru_dot","lt",95),"quay observed":("quay_west","eq","observed")}
        for n,exp in REQUIRED.items():
            ok(preds.get(n)==exp,f"domain-spec predicate meaning {n}: got {preds.get(n)} want {exp}")
ok(len(inv)>=4,"minimum 4 invariants required (empty fails)")
OPS={"eq":lambda a,b:a==b,"neq":lambda a,b:a!=b,"lt":lambda a,b:a<b,"lte":lambda a,b:a<=b,
     "gt":lambda a,b:a>b,"gte":lambda a,b:a>=b,"approx":lambda a,b:abs(a-b)<1e-9,
     "contains":lambda a,b:b in a}
def field(doc,path):
    cur=doc
    for p in path.split("."): cur=cur[p]
    return cur
for tname,doc,i in inv:
    ok(set(i)=={"name","field","op","value"},f"invariant schema {tname}: {i.get('name')}")
    ok(i.get("op") in OPS,f"invariant op not typed {tname}: {i.get('name')}")
    try: ok(OPS[i["op"]](field(doc,i["field"]),i["value"]),f"invariant failed {tname}: {i['name']}")
    except Exception as e: errors.append(f"invariant error {tname} {i.get('name')}: {e}")
ok((root/"lib/port-core.mjs").exists(),"shared library missing")
ok((root/"scripts/test.mjs").exists(),"runnable test harness missing")
bad=re.compile(r"(api[_-]?key|password|secret|bearer)\s*[:=]\s*\S+",re.I)
for f in root.rglob("*"):
    if not f.is_file(): continue
    txt=f.read_text(encoding="utf-8",errors="ignore")
    ok(not bad.search(txt),f"possible secret {f.relative_to(root)}")
    # citation metadata may carry URLs; runtime code may not fetch or embed them
    if f.suffix in (".mjs",".js",".html"):
        ok("fetch(" not in txt and "http://" not in txt and "https://" not in txt,
           f"runtime URL/fetch in {f.relative_to(root)}")
# verify MANIFEST.sha256 entries (Gemini P2 v1.1)
import hashlib
mf=root/"MANIFEST.sha256"
ok(mf.exists(),"MANIFEST.sha256 missing")
if mf.exists():
    _lines=[l for l in mf.read_text().splitlines() if l.strip()]
    ok(len(_lines)>=5,"MANIFEST.sha256 empty/small")
    _listed={l.split(None,1)[1].strip().lstrip("*") for l in _lines if len(l.split(None,1))==2}
    _actual={str(f.relative_to(root)) for f in root.rglob("*") if f.is_file() and str(f.relative_to(root))!="MANIFEST.sha256"}
    ok(_listed==_actual,f"MANIFEST.sha256 file-set mismatch extra={sorted(_listed-_actual)} missing={sorted(_actual-_listed)}")
    for line in mf.read_text().splitlines():
        if not line.strip(): continue
        want,rel=line.split(None,1); rel=rel.strip().lstrip("*")
        f=root/rel
        ok(f.exists() and hashlib.sha256(f.read_bytes()).hexdigest()==want, f"manifest mismatch {rel}")
# strict inventory: manifest.json hashes must be full 64-hex and match
# actual bytes/size; empty/truncated/stale entries fail (Sol P2)
import hashlib as _h
man=json.loads((root/"manifest.json").read_text()) if (root/"manifest.json").exists() else {}
inv_files=man.get("files",{})
ok(isinstance(inv_files,dict) and len(inv_files)>=5,"manifest inventory missing/small")
actual={str(f.relative_to(root)) for f in root.rglob("*") if f.is_file() and str(f.relative_to(root)) not in ("MANIFEST.sha256","manifest.json")}
ok(set(inv_files)==actual,f"manifest inventory != actual files: extra={sorted(set(inv_files)-actual)} missing={sorted(actual-set(inv_files))}")
for rel,meta in inv_files.items():
    h=meta.get("sha256","") if isinstance(meta,dict) else ""
    ok(isinstance(h,str) and re.fullmatch(r"[0-9a-f]{64}",h) is not None,f"inventory hash not full sha256 {rel}")
    f=root/rel
    ok(f.exists() and meta.get("bytes")==f.stat().st_size and _h.sha256(f.read_bytes()).hexdigest()==h,f"inventory mismatch {rel}")
print(json.dumps({"package":root.name,"checks":checks,"errors":errors,
                  "result":"PASS" if not errors else "FAIL"},indent=2))
sys.exit(1 if errors else 0)
