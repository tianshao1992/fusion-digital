# /beijing-challenge

Planning pages of the Beijing AI and Fusion Challenge 2027 (discussion draft).

- `/beijing-challenge` (`Beijing.tsx`) is the overview: three problems, the draft
  schedule, partners and the Shanghai recap. Keep the old section anchors working
  for shared links: `#detail`, `#t1` to `#t3`, `#how`, `#plan`, `#o-record`.
  The problems follow the order of the joint problem plan, so `#t1` is design,
  `#t2` simulation and `#t3` control.
- `/beijing-challenge/design`, `/simulation` and `/control` are one guide per
  problem (`design/Design.tsx`, `simulation/Simulation.tsx`, `control/Control.tsx`).
  The owner's names for them are 赛题一 装置设计, 赛题二 计算模拟 and 赛题三 实验运行
  (2026-12-30); the paths stay as first published.
- `/beijing-challenge/notice` (`notice/Notice.tsx`, `notice/notice.css`) is the call
  for entries, a web version of the draft notice in its seven sections.
- `Art.tsx` draws one illustration per problem (used by the overview and notice
  cards): eight simplified fusion concepts, an equilibrium with its convergence, and
  three traces through a pulse. `art-data.ts` holds flux surfaces of exact analytic
  equilibria (Solov'ev profiles, Cerfon and Freidberg 2010), generated outside the
  repository; they illustrate, they do not model a machine.
- `downloads.ts` lists the templates in `public/downloads/beijing-challenge/`
  (five Word files, one LaTeX file, two YAML files). The Problem 1 report and the
  entry form follow the partner's draft attachments; the other templates and the
  YAML formats are ENN drafts. All say they are drafts. After changing one, stage it
  and run `node scripts/assets/runtime-assets.mjs refresh-lock`.
- `layout.tsx` adds the site chrome and the chapter navigation from `Guide.tsx`.
  `proposal.ts` holds the chapters, the three problem cards and the schedule.
  `Formula.tsx` builds the MathML.

## Where the content comes from

- Problems 1 and 2 follow the joint problem plan (V1.0 draft, December 2026,
  written with Shunyuan Technology): deliverables, rounds, scoring tables and
  formulas. Change those numbers here only when the plan changes. Two things are
  left out on purpose: the semifinal sub-item points of Problem 1 (in the draft,
  the three "performance and value" sub-items total 27 against a dimension of 26)
  and the name of the host authority, which has not been announced.
- Problem 3, the later rounds of Problem 2 and the "ENN Fusion could contribute"
  blocks are ENN Fusion proposals. Problem 3 couples magnetic, density and heating
  control, has an agent design the experiment plan in the finals, and adds
  integration tests before the full-pulse test (owner's direction, 2026-12-30).
  Coil values (voltage and current limits, delays) are those of the public 2026
  semifinal model in `app/challenges/ai4s-2026`; the density and heating channels
  and the reduced coupling model are proposals without fixed numbers.
- The notice page is a pre-announcement by the owner's decision (2026-12-30): it
  names ENN Fusion and Shunyuan Technology as co-organizers and says the host is
  confirmed in the official notice. Do not name the host authority, give a
  registration channel or add committee contacts until the official notice is
  issued; tests guard this. Inquiries use the site's public contact (`inquiry` in
  `proposal.ts`, the address in `SiteFooter`).
- Everything is a draft. Each page says so and says registration is not open.
  Keep those labels until the organizers publish the official guide.

The bilingual pages use Shanghai's layout styles and experiment totals from
`app/challenges/ai4s-2026/competition.ts`. Only Shanghai has measured results.
`tests/beijing-challenge.test.mts` checks that weights and worked examples add
up. `tests/rendered-html.test.mjs` checks routes, headings, draft labels and the
English rendering.

## Pictures and video

- Pictures are in `public/images/beijing-challenge/`; the Shanghai interviews and team video use
  `public/media/ai4s-2026/zlink.mp4` and
  `public/media/beijing-challenge/lawyer.mp4`, served by an exact Nginx location
  in `deploy/aliyun-hk/nginx.conf` so that byte ranges work (a new video needs
  its own location there). After adding, replacing or
  removing one, stage it and run `node scripts/assets/runtime-assets.mjs refresh-lock`.
- The page is linked from the homepage entry list (`capabilities` in
  `app/components/home/home-content.ts`).
- Picture provenance: plasma camera frame (`cam`), equilibrium sequence (`eq`),
  device cutaway render (`device`) and device-hall photo (`hall`) are ENN material
  supplied by the project owner; `multiscale`, `coupling` and `loadchain` are
  recompressed copies of this site's own explanatory figures; `model` is a crop of
  the Paramak demo poster (MIT, see
  `public/models/paramak-tokamak-demo/PARAMAK-LICENSE.txt`). The seven pictures in
  `devices/` (tokamak, stellarator, field-reversed configuration, mirror, levitated
  dipole, Z-pinch, laser fusion, each with a thumbnail) are schematic cutaways drawn
  for the top of Problem 1 in the form of the EXL-50U render: three.js scenes
  rendered to PNG and exported as WebP by the project owner's generator
  (`device_art/`: `scenes.js`, `lib.js`, `export.cjs`). The tokamak section is an
  exact Solov'ev equilibrium (Cerfon & Freidberg 2010); the other shapes are
  illustrative. None of them is an engineering model of a particular machine, and the
  page says so under the pictures. The list is `design/concepts.ts`. `award`, `group`,
  `team-hall` and `shot-23959` are event photographs of the 2026 World AI4S Prize
  fusion track (award ceremony, on-machine validation at ENN) supplied by the
  project owner; they show participants and are published at the owner's request. The
  video `lawyer.mp4` (and its poster frame) was recorded on site on
  2026-12-13 and supplied by the project owner. The ZLink team produced the
  separate training video. The EXL-50U team reported 18 stable shots out of
  23, of which 16 reached the target shape.
