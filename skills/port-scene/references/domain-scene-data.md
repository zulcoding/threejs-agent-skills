# Domain scene-data (data/scene)

Domain owns scene *data*, scene skill owns scene *composition*:
- Station map as data: ordered stations with lane counts, shared/separate
  decks, bypass flags, upstream/downstream links, confidence per field.
- Journey definitions as ordered station lists with counting rules
  (drop/pick/shuttle; what increments, where, exactly once).
- Pose-table spec: scene, t, stage, camera, expected state — authored
  from domain beats (OCR capture, weigh, lock, land, release, barrier),
  consumed by motion (state) and scene thin-QA (matched frames).
- Label/HUD data: station names, counter definitions, hypothesis labels
  ("observed" quay-west orientation; "unverified hypothesis" only for
  terminal/CMS gate) — copy is
  domain data, not decoration added at render time.
- Phase data: current vs future-concept structures with separation rule;
  current Patimban gate no canopy, future canopy labelled concept only.
Change rule: scene-data changes bump domain version and re-validate
object -> motion -> scene in dependency order.
