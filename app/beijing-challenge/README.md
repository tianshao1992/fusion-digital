# /beijing-challenge

Planning page of the Beijing AI and Fusion Challenge (discussion draft). It is a
self-contained document with its own styles and two views (home, detailed plan),
so `route.ts` returns `challenge.html` as-is instead of rendering it inside the
site layout.

- `challenge.html` is generated from the page source kept outside this repository;
  do not edit it by hand here. Regenerate it together with the pictures.
- Pictures are in `public/images/beijing-challenge/`. After adding, replacing or
  removing one, stage it and run `node scripts/assets/runtime-assets.mjs refresh-lock`.
- The page is linked from the homepage entry list (`capabilities` in
  `app/components/home/home-content.ts`).
- Picture provenance: plasma camera frame, equilibrium sequence, device cutaway
  render and device-hall photo are ENN material supplied by the project owner;
  `multiscale`, `coupling` and `loadchain` are recompressed copies of this site's
  own explanatory figures; `model` is a crop of the Paramak demo poster (MIT, see
  `public/models/paramak-tokamak-demo/PARAMAK-LICENSE.txt`). `award`, `wall`,
  `team` and `talk` are event photographs of the 2026 World AI4S Prize fusion
  track (award ceremony, on-machine validation at ENN) supplied by the project
  owner; they show participants and are published at the owner's request. The
  physics figure inside the page is an analytic Grad-Shafranov solution computed
  for this page; the operating-space panel is schematic. The shot statistics of
  the on-machine validation (23 shots, 16 on target) are as reported by the
  EXL-50U team.
