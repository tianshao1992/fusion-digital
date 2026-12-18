# /beijing-challenge

Planning page of the Beijing AI and Fusion Challenge (discussion draft).
`page.tsx` and `Beijing.tsx` replace the standalone generated document. Keep
the old section anchors, especially `#o-record`, working for shared links.
The bilingual page uses Shanghai's layout styles and experiment totals from
`app/challenges/ai4s-2026/competition.ts`. Only Shanghai has measured results.

- Pictures are in `public/images/beijing-challenge/`; the Shanghai interviews and team video use
  `public/media/ai4s-2026/zlink.mp4` and
  `public/media/beijing-challenge/lawyer.mp4`, served by an exact Nginx location
  in `deploy/aliyun-hk/nginx.conf` so that byte ranges work (a new video needs
  its own location there). After adding, replacing or
  removing one, stage it and run `node scripts/assets/runtime-assets.mjs refresh-lock`.
- The page is linked from the homepage entry list (`capabilities` in
  `app/components/home/home-content.ts`).
- Picture provenance: plasma camera frame, equilibrium sequence, device cutaway
  render and device-hall photo are ENN material supplied by the project owner;
  `multiscale`, `coupling` and `loadchain` are recompressed copies of this site's
  own explanatory figures; `model` is a crop of the Paramak demo poster (MIT, see
  `public/models/paramak-tokamak-demo/PARAMAK-LICENSE.txt`). `award`, `wall`
  and `team` are event photographs of the 2026 World AI4S Prize fusion
  track (award ceremony, on-machine validation at ENN) supplied by the project
  owner; they show participants and are published at the owner's request. The
  video `lawyer.mp4` (and its poster frame) was recorded on site on
  2026-12-13 and supplied by the project owner. The ZLink team produced the
  separate training video. The EXL-50U team reported 18 stable shots out of
  23, of which 16 reached the target shape.
