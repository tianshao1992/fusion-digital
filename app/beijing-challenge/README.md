# /beijing-challenge

Planning page of the Beijing AI and Fusion Challenge (discussion draft). It is a
self-contained document with its own styles and two views (home, detailed plan),
so `route.ts` returns `challenge.html` as-is instead of rendering it inside the
site layout.

- `challenge.html` is generated from the page source kept outside this repository;
  do not edit it by hand here. Regenerate it together with the pictures.
- Pictures are in `public/images/beijing-challenge/`. After adding, replacing or
  removing one, stage it and run `node scripts/assets/runtime-assets.mjs refresh-lock`.
- Picture provenance: plasma camera frame, equilibrium sequence, device cutaway
  render and device-hall photo are ENN material supplied by the project owner;
  `multiscale`, `coupling` and `loadchain` are recompressed copies of this site's
  own explanatory figures; `model` is a crop of the Paramak demo poster (MIT, see
  `public/models/paramak-tokamak-demo/PARAMAK-LICENSE.txt`). The physics figure
  inside the page is an analytic Grad-Shafranov solution computed for this page;
  the operating-space panel is schematic.
