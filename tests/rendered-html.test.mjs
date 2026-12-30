import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';
import test from 'node:test';

async function loadBuiltWorker() {
  // React permits one RSC renderer per process. Reuse the production module;
  // each fetch below still receives a fresh Request, bindings and context.
  return (await import('../dist/server/index.js')).default;
}

async function render(pathname = '/', headers = {}) {
  const worker = await loadBuiltWorker();
  return worker.fetch(
    new Request(`http://localhost${pathname}`, { headers: { accept: 'text/html', ...headers } }),
    { ASSETS: { fetch: async () => new Response('Not found', { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

function englishPresentationText(html) {
  const attributes = Array.from(html.matchAll(/\b(?:alt|aria-label|title|placeholder|content)=(?:"([^"]*)"|'([^']*)')/gi))
    .map((match) => match[1] ?? match[2] ?? '')
    .join(' ');
  const documentText = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[^]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  return `${attributes} ${documentText}`
    .replace(/&(?:nbsp|#160);/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(?:x([0-9a-f]+)|(\d+));/gi, (_, hex, decimal) => String.fromCodePoint(Number.parseInt(hex ?? decimal, hex ? 16 : 10)))
    .replace(/\s+/g, ' ')
    .trim();
}

test('English presentation surfaces contain no source-language Han text', async () => {
  const routes = [
    '/', '/digital-prototype', '/explore', '/vision', '/control/exl50u', '/physics', '/engineering', '/control', '/diagnostics', '/data-foundation', '/fusion-data', '/simulations', '/ai', '/facilities',
    '/platform', '/search', '/knowledge-graph', '/roadmap', '/account', '/research-review',
    '/challenges/ai4s-2026', '/challenges/ai4s-2026/algorithm', '/challenges/ai4s-2026/experiment', '/challenges/ai4s-2026/data',
    '/beijing-challenge', '/beijing-challenge/design', '/beijing-challenge/simulation', '/beijing-challenge/control', '/beijing-challenge/notice',
  ];
  for (const pathname of routes) {
    const response = await render(pathname, { cookie: 'fusiondigital_locale=en' });
    assert.equal(response.status, 200, `${pathname} should render in English`);
    const presentation = englishPresentationText(await response.text());
    assert.doesNotMatch(presentation, /\p{Script=Han}/u, `${pathname} leaked source-language presentation text`);
    assert.doesNotMatch(presentation, /Technical annotation/i, `${pathname} exposed a generic chart placeholder`);
  }
});

async function htmlFor(pathname) {
  const response = await render(pathname);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type') ?? '', /^text\/html\b/i);
  return response.text();
}

test('principal page headings stay concise in both languages', async () => {
  const routes = ['/digital-prototype', '/explore', '/vision', '/control/exl50u', '/physics', '/engineering', '/control', '/diagnostics', '/ai', '/facilities',
    '/data-foundation', '/fusion-data', '/simulations', '/platform', '/roadmap',
    '/knowledge-graph', '/search', '/account', '/research-review'];
  for (const locale of ['zh-CN', 'en']) {
    for (const pathname of routes) {
      const response = await render(pathname, { cookie: `fusiondigital_locale=${locale}` });
      assert.equal(response.status, 200, `${pathname} ${locale} must remain available`);
      const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
      const headings = [...html.matchAll(/<h([12])\b[^>]*>([\s\S]*?)<\/h\1>/gi)]
        .map(match => englishPresentationText(match[2]));
      assert.ok(headings.length > 0, `${pathname} must retain its page structure`);
      for (const heading of headings) {
        const limit = locale === 'en' ? 120 : 64;
        assert.ok([...heading].length <= limit,
          `${pathname} ${locale} heading exceeds ${limit} characters: ${heading}`);
      }
    }
  }
});

async function listFiles(root) {
  const entries = await readdir(root, { withFileTypes: true });
  return (await Promise.all(entries.map(async (entry) => {
    const url = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, root);
    return entry.isDirectory() ? listFiles(url) : [url];
  }))).flat();
}

test('production build retains every catalog device and excludes only obsolete runtime packages', async () => {
  const distModels = new URL('../dist/client/models/', import.meta.url);
  const requiredPackages = [
    'paramak-full-device',
    'exl50u-interactive',
    'iter-public-simplified',
    'ehl2-preliminary-v1',
  ];
  for (const packageName of requiredPackages) {
    assert.ok((await stat(new URL(`${packageName}/`, distModels))).isDirectory(), `${packageName} missing from dist`);
  }

  for (const packageName of ['paramak-tokamak-demo', 'exl50u-secure-preview']) {
    await assert.rejects(stat(new URL(`${packageName}/`, distModels)), { code: 'ENOENT' });
    assert.ok(
      (await stat(new URL(`../public/models/${packageName}/`, import.meta.url))).isDirectory(),
      `${packageName} must remain available in source control`,
    );
  }

  await assert.rejects(
    stat(new URL('../dist/client/models/paramak-full-device/paramak-full-device.step', import.meta.url)),
    { code: 'ENOENT' },
  );
  assert.ok((await stat(
    new URL('../public/models/paramak-full-device/paramak-full-device.step', import.meta.url),
  )).isFile(), 'Paramak source STEP must remain available in source control');

  await assert.rejects(
    stat(new URL('../dist/client/data/fusion-knowledge-index.json', import.meta.url)),
    { code: 'ENOENT' },
  );
  const sourceSearchIndex = JSON.parse(await readFile(
    new URL('../public/data/fusion-knowledge-index.json', import.meta.url),
    'utf8',
  ));
  assert.ok(sourceSearchIndex.entries.length > 0, 'tracked search index source must remain available');

  const worker = await loadBuiltWorker();
  const searchResponse = await worker.fetch(
    new Request('http://localhost/api/search?q=EFIT&locale=en&limit=3', {
      headers: { accept: 'application/json' },
    }),
    { ASSETS: { fetch: async () => new Response('Not found', { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  assert.equal(searchResponse.status, 200, 'server-embedded search index must remain queryable');
  const searchPayload = await searchResponse.json();
  assert.ok(searchPayload.count > 0, 'server-embedded search index should return EFIT results');
  assert.equal(searchPayload.index.statistics.total, sourceSearchIndex.entries.length);

  const expandedBytes = (await Promise.all(
    (await listFiles(new URL('../dist/', import.meta.url))).map(async (file) => (await stat(file)).size),
  )).reduce((total, size) => total + size, 0);
  assert.ok(expandedBytes <= (256 * 1024 * 1024) - (3 * 1024 * 1024), `dist too large: ${expandedBytes}`);
});

test('deployment surface contains no controlled CAD or engineering mesh', async () => {
  const publicFiles = await listFiles(new URL('../public/', import.meta.url));
  const protectedGeometry = publicFiles.filter((file) => /(?:exl|iter)[^/]*\.(?:glb|gltf|step|stp|iges|igs|stl|obj|fbx)$/i.test(decodeURIComponent(file.pathname)));
  const authorizedBrowserDerivatives = [
    new URL('../public/models/exl50u-interactive/exl50u-interactive-high.meshopt.glb', import.meta.url).href,
    new URL('../public/models/exl50u-interactive/exl50u-interactive.glb', import.meta.url).href,
  ];
  assert.deepEqual(new Set(protectedGeometry.map((file) => file.href)), new Set(authorizedBrowserDerivatives));

  const serverFiles = (await listFiles(new URL('../dist/server/', import.meta.url)))
    .filter((file) => /\.(?:js|mjs|json|html|css)$/i.test(file.pathname));
  for (const file of serverFiles) {
    const body = await readFile(file, 'utf8');
    assert.doesNotMatch(body, /iter-cad-private|exl50u-cad-private|[A-Z]:\\(?:Users|Downloads|work)\\/i, `private path leaked in ${file.pathname}`);
  }
});

test('ships non-empty reports and structured download assets', async () => {
  const assets = [
    '../public/fusion-physics-simulation-report.pdf',
    '../public/tokamak-engineering-simulation-report.docx',
    '../public/tokamak-engineering-simulation-report.pdf',
    '../public/fusion-ai-native-research-report.docx',
    '../public/fusion-ai-native-paper-code-index.csv',
    '../public/data/fusion-ai-native-landscape.json',
    '../public/fusion-integrated-control-research-report.docx',
    '../public/fusion-control-paper-code-index.csv',
    '../public/fusion-control-references.bib',
    '../public/data/fusion-control-landscape.json',
    '../public/data/fusion-control-device-profiles.json',
    '../public/fusion-diagnostics-research-report.docx',
    '../public/fusion-diagnostics-paper-code-index.csv',
    '../public/fusion-diagnostics-references.bib',
    '../public/data/fusion-diagnostics-landscape.json',
    '../public/data/fusion-diagnostics-device-profiles.json',
    '../public/FusionDigital-technical-roadmap-2026-08-15.docx',
    '../public/models/paramak-tokamak-demo/paramak-tokamak-demo.step',
    '../public/models/paramak-tokamak-demo/paramak-tokamak-demo.glb',
    '../public/models/paramak-tokamak-demo/paramak-tokamak-demo-poster.png',
    '../public/models/paramak-tokamak-demo/PARAMAK-LICENSE.txt',
    '../public/models/paramak-tokamak-demo/model-manifest.json',
    '../public/models/paramak-full-device/paramak-full-device.step',
    '../public/models/paramak-full-device/paramak-full-device.glb',
    '../public/models/paramak-full-device/PARAMAK-LICENSE.txt',
    '../public/models/paramak-full-device/model-manifest.json',
    '../public/models/iter-public-simplified/model-manifest.json',
    '../public/licenses/ITER-PUBLIC-VISUALIZATION-DERIVATIVE.txt',
    '../public/models/device-catalog.json',
  ];
  for (const asset of assets) {
    const info = await stat(new URL(asset, import.meta.url));
    assert.ok(info.isFile(), `${asset} must be a file`);
    assert.ok(info.size > 0, `${asset} must not be empty`);
  }

  const landscape = JSON.parse(
    await readFile(new URL('../public/data/fusion-ai-native-landscape.json', import.meta.url), 'utf8'),
  );
  assert.ok(landscape.entries.length > 0);
  assert.equal(landscape.statistics.total, landscape.entries.length);

  const controlLandscape = JSON.parse(
    await readFile(new URL('../public/data/fusion-control-landscape.json', import.meta.url), 'utf8'),
  );
  const controlDevices = JSON.parse(
    await readFile(new URL('../public/data/fusion-control-device-profiles.json', import.meta.url), 'utf8'),
  );
  assert.ok(controlLandscape.entries.length >= 80);
  assert.equal(controlLandscape.statistics.total, controlLandscape.entries.length);
  assert.equal(new Set(controlLandscape.entries.map((item) => item.id)).size, controlLandscape.entries.length);
  assert.equal(new Set(controlLandscape.entries.map((item) => item.projectId)).size, controlLandscape.entries.length);
  assert.ok(controlLandscape.entries.every((item) => item.papers.length > 0));
  assert.ok(controlLandscape.entries.every((item) => item.papers.every((paper) => paper.year > 0)));
  assert.ok(controlLandscape.entries.every((item) => item.code.every((artifact) => artifact.status !== 'not-public' || artifact.url === null)));
  const byId = Object.fromEntries(controlLandscape.entries.map((item) => [item.id, item]));
  assert.equal(byId['CPT-010'].primaryTask, 'T4');
  assert.equal(byId['CPT-031'].primaryTask, 'T0');
  assert.equal(byId['CPT-043'].primaryTask, 'T0');
  assert.equal(byId['PCS-039'].primaryTask, 'T0');
  assert.equal(byId['PCS-039'].evidenceLevel, 'E4');
  assert.equal(byId['CPT-049'].evidenceLevel, 'E2');
  assert.deepEqual(controlLandscape.entries.filter((item) => item.deploymentLevel === 'D5').map((item) => item.id), ['CPT-045']);
  assert.ok(controlDevices.devices.length >= 16);
  assert.equal(controlDevices.statistics.total, controlDevices.devices.length);
  assert.ok(controlDevices.devices.every((device) => device.representativeWorks.length > 0));
  assert.ok(controlDevices.devices.every((device) => device.papers.every((paper) => paper.year > 0)));
  for (const name of ['DIII-D', 'TCV', 'EAST', 'ITER', 'EXL-50U', 'EHL-2']) {
    assert.ok(controlDevices.devices.some((device) => device.name.includes(name)), `missing device profile ${name}`);
  }

  const diagnosticsLandscape = JSON.parse(
    await readFile(new URL('../public/data/fusion-diagnostics-landscape.json', import.meta.url), 'utf8'),
  );
  const diagnosticsDevices = JSON.parse(
    await readFile(new URL('../public/data/fusion-diagnostics-device-profiles.json', import.meta.url), 'utf8'),
  );
  assert.ok(diagnosticsLandscape.entries.length >= 90);
  assert.equal(diagnosticsLandscape.statistics.total, diagnosticsLandscape.entries.length);
  assert.equal(new Set(diagnosticsLandscape.entries.map((item) => item.id)).size, diagnosticsLandscape.entries.length);
  assert.ok(diagnosticsLandscape.entries.every((item) => item.papers.length > 0));
  assert.ok(diagnosticsLandscape.entries.every((item) => item.papers.every((paper) => paper.year > 0)));
  assert.ok(diagnosticsLandscape.entries.every((item) => item.code.every((asset) => asset.status !== 'not-public' || asset.url === null)));
  assert.deepEqual(
    new Set(diagnosticsLandscape.entries.flatMap((item) => [item.primaryTask, ...item.relatedTasks])),
    new Set(['DG0', 'DG1', 'DG2', 'DG3', 'DG4', 'DG5', 'DG6', 'DG7', 'DG8', 'DG9', 'DG10', 'DG11']),
  );
  assert.equal(diagnosticsLandscape.statistics.uniquePapers, 167);
  assert.equal(diagnosticsLandscape.statistics.uniqueCodeAssets, 35);
  const diagnosticById = Object.fromEntries(diagnosticsLandscape.entries.map((item) => [item.id, item]));
  assert.match(diagnosticById['DSI-035'].title, /Tokamak Systems Monitor/);
  assert.equal(diagnosticById['DSI-035'].evidenceLevel, 'E2');
  assert.equal(diagnosticById['DSI-032'].deploymentLevel, 'D2');
  assert.equal(diagnosticsDevices.statistics.total, diagnosticsDevices.devices.length);
  assert.ok(diagnosticsDevices.devices.length >= 18);
  for (const name of ['DIII-D', 'TCV', 'EAST', 'ITER', 'EXL-50U', 'EHL-2']) {
    assert.ok(diagnosticsDevices.devices.some((device) => device.name.includes(name)), `missing diagnostics device profile ${name}`);
  }
  const exlDiagnostics = diagnosticsDevices.devices.find((device) => device.name.includes('EXL-50U'));
  assert.match(exlDiagnostics.type, /中心螺线管/);
  assert.doesNotMatch(exlDiagnostics.type, /^无中心螺线管/);

  const modelManifest = JSON.parse(
    await readFile(new URL('../public/models/paramak-tokamak-demo/model-manifest.json', import.meta.url), 'utf8'),
  );
  assert.equal(modelManifest.generator.name, 'Paramak');
  assert.equal(modelManifest.generator.version, '0.9.11');
  assert.equal(modelManifest.generator.license, 'MIT');
  assert.equal(modelManifest.schemaVersion, '1.1');
  assert.equal(modelManifest.access.classification, 'PUBLIC');
  assert.equal(modelManifest.devicePackage.authority, 'illustrative');
  assert.ok(modelManifest.systems.length >= 5);
  assert.ok(modelManifest.systems.flatMap((system) => system.parts).length >= 10);
  assert.ok(modelManifest.webModel.triangles > 0);
  assert.equal(modelManifest.webModel.linearUnit, 'metre');
  assert.match(modelManifest.disclaimer, /not an engineering model of EXL-50U/);
});

test('ships a closed, public DeviceManifest for the CAD viewer', async () => {
  const manifest = JSON.parse(await readFile(
    new URL('../public/models/paramak-tokamak-demo/model-manifest.json', import.meta.url),
    'utf8',
  ));
  const schema = JSON.parse(await readFile(
    new URL('../public/models/device-manifest.schema.json', import.meta.url),
    'utf8',
  ));
  assert.equal(manifest.schemaVersion, '1.1');
  assert.equal(manifest.access.classification, 'PUBLIC');
  assert.equal(manifest.access.redistributionAllowed, true);
  assert.deepEqual(schema.properties.schemaVersion.enum, ['1.1', '1.2', '1.3', '1.4', '1.5']);
  const parts = manifest.systems.flatMap((system) => system.parts);
  assert.equal(parts.length, 17);
  assert.equal(new Set(parts.map((part) => part.id)).size, parts.length);
  assert.equal(new Set(parts.map((part) => part.nodeName)).size, parts.length);
  assert.match(manifest.assets.webModel.sha256, /^[A-F0-9]{64}$/i);
  assert.ok(manifest.assets.webModel.bytes > 0);
});

test('server-renders the FusionDigital community portal', async () => {
  const html = await htmlFor('/');
  assert.match(html, /FusionDigital/);
  assert.match(html, /<link rel="canonical" href="https:\/\/fusiondigital\.club\/"/);
  assert.match(html, /<meta property="og:url" content="https:\/\/fusiondigital\.club\/"/);
  assert.match(html, /<meta property="og:image" content="https:\/\/fusiondigital\.club\/figures\/fusion-twin-ai-native-overview\.png"/);
  assert.doesNotMatch(html, /fusion-physics-atlas-2026\.tianyuanliu1992\.chatgpt\.site/);
  assert.match(html, /href="\/physics"/);
  assert.match(html, /href="\/engineering"/);
  assert.match(html, /href="\/control"/);
  assert.match(html, /href="\/diagnostics"/);
  assert.match(html, /href="\/diagnostics"[^>]*data-knowledge-module="diagnostics"[^>]*>[\s\S]*?<span>诊断感知<\/span><\/a>/);
  assert.match(html, /href="\/ai"/);
  assert.match(html, /href="\/facilities"/);
  assert.match(html, /href="\/digital-prototype"/);
  assert.match(html, /href="\/fusion-data"/);
  assert.equal((html.match(/class="siteKnowledgeHome[^\"]*"[^>]*href="\/knowledge-graph"|href="\/knowledge-graph"[^>]*class="siteKnowledgeHome[^\"]*"/g) ?? []).length, 2, 'desktop and mobile Knowledge menus must link to the graph home');
  assert.equal((html.match(/data-knowledge-module=/g) ?? []).length, 20, 'desktop and mobile Knowledge menus must expose all ten modules');
  assert.equal((html.match(/data-primary-nav="home"/g) ?? []).length, 2, 'desktop and mobile primary navigation must expose the home overview');
  assert.equal((html.match(/>\u4e3b\u9875\u6982\u89c8<\/a>/g) ?? []).length, 2, 'both primary navigation renderings must label the root destination \u4e3b\u9875\u6982\u89c8');
  const activeHomeLinks = html.match(/<a(?=[^>]*href="\/")(?=[^>]*class="active")(?=[^>]*aria-current="page")(?=[^>]*data-primary-nav="home")[^>]*>\u4e3b\u9875\u6982\u89c8<\/a>/g) ?? [];
  assert.equal(activeHomeLinks.length, 2, 'desktop and mobile root navigation entries must both be active on the home page');
  const englishHomeResponse = await render('/', { cookie: 'fusiondigital_locale=en' });
  assert.equal(englishHomeResponse.status, 200);
  const englishHomeHtml = await englishHomeResponse.text();
  const activeEnglishHomeLinks = englishHomeHtml.match(/<a(?=[^>]*href="\/")(?=[^>]*class="active")(?=[^>]*aria-current="page")(?=[^>]*data-primary-nav="home")[^>]*>Home<\/a>/g) ?? [];
  assert.equal(activeEnglishHomeLinks.length, 2, 'desktop and mobile root navigation entries must both render active Home links in English');
  assert.equal((html.match(/data-primary-nav="roadmap"/g) ?? []).length, 2, 'desktop and mobile primary navigation must expose the program roadmap');
  assert.ok((html.match(/>路线规划<\/a>/g) ?? []).length >= 2, 'desktop and mobile primary navigation must label the destination 路线规划');
  assert.equal((html.match(/data-primary-nav="fusionData"/g) ?? []).length, 2, 'desktop and mobile primary navigation must expose the fusion data workspace');
  assert.ok((html.match(/>聚变数据<\/a>/g) ?? []).length >= 2, 'desktop and mobile primary navigation must label the destination 聚变数据');
  assert.doesNotMatch(html, /class="siteKnowledgeRoadmap/, 'Knowledge menus must not duplicate the promoted program roadmap');
  const primaryNavigation = [...html.matchAll(/data-primary-nav="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(primaryNavigation, [
    'home', 'facilities', 'prototype', 'simulations', 'fusionData', 'roadmap', 'challenge', 'knowledge',
    'home', 'facilities', 'prototype', 'simulations', 'fusionData', 'roadmap', 'challenge', 'knowledge',
  ], 'desktop and mobile navigation must expose the same eight destinations with Home first and Knowledge last');
  assert.doesNotMatch(html, /知识智能/);
  assert.match(html, /fusiondigital-mark\.png/);
  assert.match(html, /class="brandWordmark"/);
  assert.match(html, /class="brandFusion">Fusion/);
  assert.match(html, /class="brandDigital">Digital/);
  assert.match(html, /让聚变，/);
  assert.match(englishHomeHtml, /Fusion begins/);
  for (const href of ['/digital-prototype', '/explore', '/vision', '/control/exl50u']) {
    assert.ok(html.includes(`href="${href}"`), `homepage must link directly to ${href}`);
  }
  assert.doesNotMatch(html, /id="prototype-workspace"|data-three-viewer=|class="fdResearchDisclosure"/);
});

test('independent research pages preserve diagrams, devices, photographs and scientific boundaries', async () => {
  const routes = ['/digital-prototype', '/explore', '/control/exl50u'];
  const html = (await Promise.all(routes.map(htmlFor))).join('\n');
  const englishHtml = (await Promise.all(routes.map(async (route) => {
    const response = await render(route, { cookie: 'fusiondigital_locale=en' });
    assert.equal(response.status, 200, `${route} must remain available in English`);
    return response.text();
  }))).join('\n');
  assert.match(html, /TOOLS &amp; METHODS/);
  assert.equal((html.match(/id="prototype-workspace"/g) ?? []).length, 1);
  assert.doesNotMatch(html, />三维与 EFIT 联动<\/a>/);
  assert.match(html, /data-three-viewer="paramak-full-device"/);
  assert.match(html, /装置三维可视化/);
  assert.doesNotMatch(html, /装置、三维与 EFIT 联动|从顶部装置卡选择样机/);
  assert.match(html, /EXL(?:‑|-)?50U 2026 升级版/);
  assert.match(html, /EXL(?:‑|-)?50U 总装（2026(?:‑|-)?06(?:‑|-)?30）/);
  assert.match(html, /ITER 教育高精度模型/);
  assert.match(html, /搜索名称、ID 或工程标签/);
  assert.doesNotMatch(html, /class="tokamakCadTrust"|class="tokamakCadFootnotes"/);
  assert.match(html, /data-echart="fusion-twin-system-map"/);
  assert.match(html, /一个装置 · 一条数字主线 · 十项协同能力/);
  assert.match(html, /ONE ASSET · ONE DIGITAL THREAD · TEN COORDINATED CAPABILITIES/);
  for (const baseline of ['AS-DESIGNED', 'AS-BUILT', 'AS-COMMISSIONED', 'AS-OPERATED', 'AS-MAINTAINED', 'AS-DECOMMISSIONED']) {
    assert.match(html, new RegExp(baseline));
  }
  for (const domain of ['物理模拟', '工程仿真', '集成控制', '诊断感知', '能量转化', '辅机模拟', '人机交互', '数据基座', '总体集成', '智能原生']) {
    assert.match(html, new RegExp(domain));
  }
  assert.match(html, /class="fusionTwinModuleDock"/);
  assert.equal((html.match(/data-module-id=/g) ?? []).length, 10);
  assert.match(html, /NESTED CLOCKS/);
  assert.match(html, /μs—ms/);
  assert.match(html, /年—数十年/);
  assert.match(html, /安全与授权门/);
  assert.match(html, /AI 加速感知、代理建模、优化与知识协同/);
  assert.match(html, /人工智能不得直接连接装置执行器/);
  assert.match(html, /data-echart="phase-one-roadmap"/);
  assert.match(html, /一期先闭合一条可信数字线程/);
  assert.match(html, /EXL(?:‑|-)?50U 可验证窄域孪生/);
  assert.match(html, /R0 控制服务化到 R1 窄域数字影子之间/);
  assert.match(html, /现有基线/);
  assert.match(html, /一期建设/);
  assert.match(html, /一期后缺口/);
  assert.match(html, /G0—G2/);
  assert.match(html, /08 数据基座/);
  assert.match(html, /六个能力门表达依赖顺序与建设边界/);
  assert.equal((html.match(/data-roadmap-module-id=/g) ?? []).length, 10);
  assert.doesNotMatch(html, /roadmap-image2-v2\.png|class="roadmapCards"/);
  assert.doesNotMatch(html, /COMMUNITY THESIS|DIGITAL TWIN MAINLINE|一炮一链：聚变数字孪生的共同主线/);
  assert.match(html, /fusion-twin-ai-native-overview\.png/);
  assert.match(html, /loading="lazy" decoding="async"/);
  assert.match(html, /src="\/photos\/exl50u-device\.jpg"/);
  assert.match(html, /class="heroPhotography heroVrTour"/);
  assert.match(html, /进入 VR 实景/);
  assert.match(englishHtml, /Enter the VR tour/);
  assert.doesNotMatch(html, /class="deviceVrTour"/);
  assert.match(html, /src="\/photos\/iter-assembly\.jpg"/);
  assert.match(html, /© ENN Research/);
  assert.match(html, /© ITER Organization/);
  assert.equal((html.match(/<details class="editorialDisclosure"/g) ?? []).length, 2);
  assert.doesNotMatch(html, /class="plantValue"|class="heroMetrics"/);
  assert.match(html, /数字孪生不替代实体验证或安全系统/);
  assert.match(html, /能量转化/);
  assert.match(englishHtml, /Energy Conversion/);
  assert.match(html, /辅机模拟/);
  assert.match(html, /人机交互/);
  assert.match(html, /总体集成/);
  assert.match(englishHtml, /Whole-Plant Integration/);
  assert.match(englishHtml, /Diagnostics &amp; Sensing/);
  assert.doesNotMatch(html, /智能诊断|INTELLIGENT DIAGNOSTICS/);
  for (const figure of [
    'domain-physics-dark-image2.png',
    'domain-engineering-dark-image2.png',
    'domain-integrated-control-dark-image2.png',
    'domain-intelligent-diagnostics-dark-image2.png',
    'domain-energy-conversion-dark-image2.png',
    'domain-auxiliary-systems-dark-image2.png',
    'domain-human-machine-interaction-dark-image2.png',
    'domain-data-foundation-dark-image2.png',
    'domain-whole-plant-integration-dark-image2.png',
    'domain-ai-native-dark-image2.png',
  ]) assert.match(html, new RegExp(figure.replaceAll('.', '\\.')));
  assert.doesNotMatch(html, /发电系统|POWER SYSTEMS|本质安全/);
});

test('Beijing proposal preserves deep links and separates the Shanghai shot results', async () => {
  const html = await htmlFor('/beijing-challenge');
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  for (const id of ['detail', 't1', 't2', 't3', 'how', 'plan', 'o-record']) assert.ok(html.includes('id="' + id + '"'));
  assert.ok(html.includes('bjChallenge') && html.includes('shHero'));
  assert.ok(html.includes('href="/challenges/ai4s-2026/experiment#teams"'));
  assert.ok(html.includes('/data?shot=23959&amp;t_ms=400'));
  assert.ok(html.includes('/digital-prototype?shot=23959&amp;t_ms=400#prototype-workspace'));
  assert.equal((html.match(/<article class="bjTrack"/g) ?? []).length, 3);
  for (const label of ['建议评分权重', '硬件在环', '暂未开放报名']) assert.ok(html.includes(label), label);
  const summary = html.match(/<dl class="bjResults">([\s\S]*?)<\/dl>/)?.[1] ?? '';
  assert.deepEqual(Array.from(summary.matchAll(/<dd>(\d+)<\/dd>/g), match => match[1]), ['8', '23', '18', '16']);
});

test('Beijing has one guide per problem, each a labelled draft with its own heading', async () => {
  const base = '/beijing-challenge';
  const guides = {
    '': ['拟定名称', '牵头出题', '1 月 29 日前', '6 月 1 日至 15 日', '装置设计', '计算模拟', '实验运行'],
    '/design': ['三维设计图', '现场改题', '查看初赛的 14 个评分子项', 'https://fusion30.com/FusionNexus/wiki/category/device', 'p1-design-report-template.docx', 'p1-design-report-template.tex',
      'src="/images/beijing-challenge/device.webp"', 'class="bjPicker"', '其余七幅是为说明位形特点绘制的示意图'],
    '/simulation': ['Grad–Shafranov', '129 × 129', 'G4', '74.95', '先算后放', 'p2-submission-notes-template.docx'],
    '/control': ['入围不等于获准上机', '硬件在环', 'C4', '68.2', '±1,500 V', '/challenges/ai4s-2026/experiment#communication', '密度', '加热', '智能体', '联调', 'p3-pulse-plan-template.yaml', 'p3-goal-card-example.yaml'],
    '/notice': ['聚智逐日', '以正式通知为准', '3 月 1 日', 'mailto:', '联合主办', 'id="register"', 'id="contact"', 'entry-form-and-authorization.docx', 'id="templates"'],
  };
  const tables = { '/design': 2, '/simulation': 2, '/control': 2, '/notice': 1 };
  const equations = { '/simulation': 4, '/control': 4 };
  // One illustration per problem on the overview and the notice; template links per page (the notice adds a button).
  const illustrations = { '': 3, '/notice': 3 };
  const downloads = { '/design': 2, '/simulation': 1, '/control': 4, '/notice': 9 };
  // Problem 1 opens with a picker of eight device concepts.
  const concepts = { '/design': 8 };
  for (const [suffix, marks] of Object.entries(guides)) {
    const html = await htmlFor(base + suffix);
    const nav = html.match(/<nav class="shNav"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? '';
    assert.deepEqual(Array.from(nav.matchAll(/href="([^"]+)"/g), match => match[1]), Object.keys(guides).map(path => base + path), suffix);
    const current = nav.match(/<a\b[^>]*aria-current="page"[^>]*>/)?.[0] ?? '';
    assert.ok(current.includes('href="' + base + suffix + '"'), suffix + ' marks the current chapter');
    assert.equal((html.match(/<h1\b/g) || []).length, 1, suffix);
    const status = suffix === '/notice' ? ['预通知', '报名尚未开放'] : ['讨论稿', '暂未开放报名'];
    for (const mark of status) assert.ok(html.includes(mark), suffix + ' must stay labelled: ' + mark);
    for (const mark of marks) assert.ok(html.includes(mark), suffix + ' ' + mark);
    assert.ok((html.match(/<table class="bjTable"/g) || []).length >= (tables[suffix] ?? 0), suffix);
    assert.ok((html.match(/<math\b/g) || []).length >= (equations[suffix] ?? 0), suffix);
    assert.equal((html.match(/<svg class="bjArt"/g) || []).length, illustrations[suffix] ?? 0, suffix + ' illustrations');
    assert.equal((html.match(/href="\/downloads\/beijing-challenge\/[a-z0-9.-]+" download="/g) || []).length, downloads[suffix] ?? 0, suffix + ' template links');
    assert.equal(new Set(html.match(/src="\/images\/beijing-challenge\/devices\/[a-z-]+-thumb\.webp"/g) || []).size, concepts[suffix] ?? 0, suffix + ' device concepts');
    // The host authority is named only once it has issued the official notice.
    assert.doesNotMatch(html, /产业局/, suffix);
  }
  const overview = await htmlFor(base);
  const tracks = overview.split('<article class="bjTrack"').slice(1);
  for (const [i, suffix] of ['/design', '/simulation', '/control'].entries()) {
    assert.ok(tracks[i].includes('href="' + base + suffix + '"'), 'problem ' + (i + 1) + ' links to its guide');
  }
});

test('Shanghai competition has exactly four sections and direct shot links', async () => {
  const base = '/challenges/ai4s-2026';
  const tabs = ['', '/algorithm', '/experiment', '/data'];
  for (const tab of tabs) {
    const html = await htmlFor(base + tab);
    const nav = html.match(/<nav class="shNav"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? '';
    assert.equal((nav.match(/<a\b/g) || []).length, 4, tab);
    for (const suffix of tabs) assert.ok(nav.includes('href="' + base + suffix + '"'));
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    if (tab !== '/data') {
      const repos = html.match(/<section class="shRepos"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? '';
      const branches = tab === '/algorithm' ? ['main', 'xpt-semifinal'] :
        tab === '/experiment' ? ['multi-shot'] : ['main', 'xpt-semifinal', 'multi-shot'];
      for (const branch of branches) {
        assert.ok(repos.includes('href="https://github.com/dsqzhou/fusion-control-comp/tree/' + branch + '"'));
      }
      if (tab !== '/experiment') assert.ok(html.includes('href="https://competition.ai4s.com.cn/m/12"'));
      if (tab) {
        assert.ok(html.indexOf(repos) < html.indexOf('<h1'), 'relevant code before the brief');
        assert.ok((html.match(/<math\b/g) || []).length >= 2);
      }
    }
    if (!tab) {
      const hero = html.match(/<header class="shHero">([\s\S]*?)<\/header>/)?.[1] ?? '';
      for (const photo of ['exl50u-device.jpg', 'award.webp', 'group.webp']) assert.ok(hero.includes(photo));
      assert.ok(hero.includes('/experiment#teams') && !hero.includes('shot-23959.webp'));
      assert.match(hero, /<h1[^>]*>[^]*?AI[^]*?<\/h1>/);
      for (const name of ['联合主办', '复旦大学', '上海科学智能研究院', '赛道协办', '新奥科技发展有限公司', '新奥聚变']) assert.ok(hero.includes(name), name);
      assert.ok(html.includes('https://competition.ai4s.com.cn/race/12/rank'));
      assert.match(html, /<strong>134<\/strong>[\s\S]*<strong>60<\/strong>/);
    }
    if (tab === '/algorithm') {
      assert.ok(html.includes('https://competition.ai4s.com.cn/race/12/description'));
      assert.ok(html.includes('id="shTau"') && html.includes('examples/train_f2_ppo.py'));
      assert.ok(html.includes('shWindings') && html.includes('shMode'));
      for (const item of ['shDelay', 'Grad–Shafranov', 'SemifinalReward', 'PPO-Clip', 'docs/power_supply_model.md']) assert.ok(html.includes(item), item);
      assert.ok(html.includes('configs/xpt_reference_targets.json') && html.includes('configs/f1_reference_targets.json'));
      assert.equal((html.match(/<table\b/g) || []).length, 2);
      for (const task of ['F-1', 'F-2a', 'F-2b']) assert.ok(html.includes('>' + task + '</th>'));
    }
    if (tab === '/experiment') {
      assert.ok(html.includes('/data?shot=23979&amp;t_ms=555'));
      const roster = html.split('id="teams"')[1].split('</section>')[0];
      assert.equal(new Set(roster.match(/digital-prototype\?shot=\d+&amp;t_ms=300#prototype-workspace/g)).size, 23);
      assert.ok(html.includes('multi-shot/docs/cases.md') && html.includes('21743_300'));
      assert.equal((html.match(/class="shArcNode /g) || []).length, 5);
      assert.ok(html.includes('id="shArcDetail"'));
      assert.ok(html.indexOf('id="shArcHeading"') < html.indexOf('id="training"'));
      const signalPath = html.match(/<section id="communication"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? '';
      for (const text of ['shCircuitWide', 'shCircuitNarrow', 'AI 控制', '本地位置估计', '电源与线圈', 'PCS', 'EXL-50U']) {
        assert.ok(signalPath.includes(text), text);
      }
      assert.doesNotMatch(signalPath, /RFM[1-4]|DAQ/);
      const transfer = html.match(/<div id="transfer">([\s\S]*?)<div class="shMethodRefs"/)?.[1] ?? '';
      assert.equal((transfer.match(/<p>/g) ?? []).length, 2);
      assert.doesNotMatch(transfer, /<(dl|ul|ol)\b/);
      for (const text of ['FGE', '域随机化', '随机延迟', 'Kalman', 'Picard', '准确性', '可靠性', '实时性', 'arxiv.org/abs/2601.12378']) {
        assert.ok(html.includes(text), text);
      }
      assert.doesNotMatch(html, /MAPE|shLogMetrics|电流跟得有多准|瞬时电流误差/);
      assert.ok(html.includes('/media/ai4s-2026/zlink.mp4') && html.includes('ZLink'));
    }
    if (tab === '/data') assert.ok(html.includes('78.3') && html.includes('69.6'));
  }
});

test('scroll-story homepage presents six ordered themes and preserves functional entry points', async () => {
  const html = (await htmlFor('/')).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const text = html.replace(/<!--[^]*?-->/g, '').replace(/<[^>]*>/g, '');
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
  assert.equal((html.match(/id="capabilities"/g) ?? []).length, 1);
  assert.deepEqual([...html.matchAll(/data-story="(\d)"/g)].map(m => m[1]), ['0', '1', '2', '3', '4', '5']);
  for (const href of ['/digital-prototype', '/fusion-data', '/simulations', '/search', '/knowledge-graph', '/facilities', '/beijing-challenge', '/vision', '/explore', '/control/exl50u', '/ai']) {
    assert.ok(html.includes(`href="${href}"`), `homepage must expose ${href} without client interaction`);
  }
  for (const value of ['700+', '≤ 2 cm', '&lt; 10 kA', '400–600 kA', '678', '786', 'FusionEvolve', 'FusionControl', '氢硼', '不代表 EXL-50U 已实现燃烧等离子体或发电']) {
    assert.ok(text.includes(value), `homepage must retain ${value}`);
  }
  assert.match(html, /href="mailto:liutianyuan@enn\.cn"/);
  assert.doesNotMatch(html, /mailto:tianshao1992@gmail\.com/);
  for (const value of ['让聚变，', '面向一座电厂', '一个演进闭环', '验证', '外推', '进化', '常态化运行', '可验证的试验场', '净电功率']) assert.ok(text.includes(value), value);
  assert.match(html, /聚变反应概念 · 非实测/);
  assert.doesNotMatch(html, /id="(?:prototype-workspace|domains)"|data-three-viewer=|\/images\/fusion-energy\//);
});

test('each homepage chapter includes a themed visual with truthful image scope', async () => {
  const html = (await htmlFor('/')).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const sections = [...html.matchAll(/<section\b[^>]*data-story="(\d)"[\s\S]*?<\/section>/g)];
  assert.equal(sections.length, 6);
  for (const section of sections) assert.match(section[0], /<svg\b|<img\b/, `chapter ${section[1]} needs a visual`);
  assert.doesNotMatch(html, /螺旋磁约束|高温等离子体|ssPlasmaLabels/);
  for (const file of ['fusion-energy-source.png', 'power-conversion-atlas.png', 'electric-grid.png', 'agent-modular-environment.png']) {
    assert.ok(html.includes(`/images/story/${file}`));
    assert.ok((await stat(new URL(`../public/images/story/${file}`, import.meta.url))).size > 1000);
  }
  assert.match(html, /概念插画/);
  assert.match(html, /方法示意 · 非实验数据/);
  assert.match(html, /src="\/photos\/exl50u-device\.jpg"/);
  const styles = await readFile(new URL('../app/components/home/fusion-story.css', import.meta.url), 'utf8');
  for (const token of ['--color-canvas', '--color-surface', '--color-ink', '--color-info-strong', '--color-accent-strong']) assert.ok(styles.includes(`var(${token})`));
  assert.doesNotMatch(styles, /--story-|#080c14|#293de0|#b7f7de|#e6e9ff/);
  assert.match(styles, /data-paused='true'\] \.ssPlasmaBloom/);
  assert.match(styles, /@media\(max-width:440px\).*\.storyHome \.siteNav > \.siteAccountAccess \{ display:none; \}/);
});

test('plant chapter compares five conditional conversion paths with separate heat and electricity branches', async () => {
  for (const en of [false, true]) {
    const response = await render('/', en ? { cookie: 'fusiondigital_locale=en' } : {});
    const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    const plant = html.match(/<section\b[^>]*id="power-plant"[\s\S]*?<\/section>/)?.[0];
    assert.ok(plant);
    assert.deepEqual([...plant.matchAll(/data-route="([^"]+)"/g)].map(m => m[1]), ['rankine', 'brayton', 'direct', 'mhd', 'solid-state']);
    assert.match(plant, /依装置选择的候选路线，并非同时接入|Alternative routes, selected for the device/);
    assert.match(plant, /data-from="conversion" data-to="heat-sink"/);
    assert.match(plant, /data-from="electricity" data-to="grid"/);
    assert.match(plant, /<img[^>]*class="pcGridEquipment"[^>]*src="\/images\/story\/electric-grid\.png"[^>]*width="1024" height="1536"/);
    assert.match(plant, /升压变压器、开关设备与输电铁塔的概念插画|Concept illustration of a step-up transformer, switchgear and transmission pylons/);
    assert.match(plant, /调节 · 保护 · 升压|Condition · protect · step up/);
    assert.match(plant, /data-from="electricity" data-to="auxiliary-systems"/);
    assert.match(plant, /布雷顿热循环|Brayton thermal cycle/);
    assert.match(plant, /不能假定任意托卡马克可直接接入|not a plug-in option for any tokamak/);
    assert.match(plant, /图中仅以热光伏设备作为代表|illustration represents TPV only/);
    assert.match(plant, /非工程设计|NOT AN ENGINEERING DESIGN/);
    assert.match(plant, /冷凝 · 给水 · 吸热|Condense · pump · heat addition/);
    assert.match(plant, /冷却 · 压缩 · 吸热|Cool · compress · heat addition/);
    assert.doesNotMatch(plant, /future-plant\.png|中子|包层|neutron|blanket|\d+%/);
    assert.equal((plant.match(/href="\/images\/story\/power-conversion-atlas.png"/g) ?? []).length, 5);
  }
});

test('agent value chapter visualizes validation, exploration and conditional self-improvement', async () => {
  for (const en of [false, true]) {
    const response = await render('/', en ? { cookie: 'fusiondigital_locale=en' } : {});
    const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    const section = html.match(/<section\b[^>]*id="twin-value"[\s\S]*?<\/section>/)?.[0];
    assert.ok(section);
    assert.deepEqual([...section.matchAll(/data-agent-phase="([^"]+)"/g)].map(m => m[1]), ['verify', 'extend', 'evolve']);
    assert.equal((section.match(/class="alGraphic"/g) ?? []).length, 3);
    assert.equal((section.match(/class="alSteps"/g) ?? []).length, 3);
    assert.equal((section.match(/class="alResult"/g) ?? []).length, 3);
    assert.equal((section.match(/aria-controls="agent-cycle-context"/g) ?? []).length, 3);
    assert.equal((section.match(/aria-pressed="true"/g) ?? []).length, 1);
    assert.match(section, /role="status" aria-live="polite" aria-atomic="true" id="agent-cycle-context"/);
    assert.match(section, /data-phase="verify"/);
    assert.match(section, /未参与校准的实验数据|held-out experiments/);
    assert.match(section, /待验证的实验候选|An experiment candidate, not a verified result/);
    assert.match(section, /改写工具与工作流|Revise tools &amp; workflow/);
    assert.match(section, /通过才更新 Aₙ₊₁；否则保留 Aₙ|Promote Aₙ₊₁ only if it passes; otherwise retain Aₙ/);
    assert.match(section, /方法示意 · 非实验数据|METHOD SCHEMATIC · NOT EXPERIMENTAL DATA/);
  }
  const styles = await readFile(new URL('../app/components/home/agent-learning-cycle.css', import.meta.url), 'utf8');
  for (const token of ['--color-ink', '--color-info-strong', '--color-accent-strong', '--color-surface']) assert.ok(styles.includes(`var(${token})`));
  assert.match(styles, /prefers-reduced-motion:reduce/);
});

test('future chapter illustrates an agent and virtual fusion environment without text panels', async () => {
  for (const en of [false, true]) {
    const response = await render('/', en ? { cookie: 'fusiondigital_locale=en' } : {});
    const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    const section = html.match(/<section\b[^>]*id="agent-future"[\s\S]*?<\/section>/)?.[0];
    assert.ok(section);
    assert.deepEqual([...section.matchAll(/data-actor="([^"]+)"/g)].map(m => m[1]), ['agent', 'virtual-environment']);
    for (const relation of ['data-from="agent" data-to="virtual-environment"', 'data-from="virtual-environment" data-to="agent"']) assert.ok(section.includes(relation));
    assert.match(section, /<img[^>]*class="faSceneImage"[^>]*src="\/images\/story\/agent-modular-environment\.png"[^>]*width="1536" height="1024"/);
    assert.match(section, /模块化计算核心|modular computational core/);
    assert.doesNotMatch(section, /计算脑|computational brain/);
    assert.match(section, /聚变科研智能体|RESEARCH AGENT/);
    assert.match(section, /虚拟聚变环境|VIRTUAL FUSION ENVIRONMENT/);
    assert.match(section, /评测通过，再更新策略与工具|Refine strategies &amp; tools only after passing evaluation/);
    assert.match(section, /AI 生成 · 协同概念示意|AI-GENERATED COLLABORATION CONCEPT/);
    assert.match(section, /不代表已部署自主实验闭环|not a claim of a deployed autonomous loop/);
    assert.match(section, /软件智能体的视觉隐喻|visual metaphor for a software agent/);
    assert.doesNotMatch(section, /agent-twin\.png|ssFutureBridge|ssFutureLoop|faActor|faSteps|faContext|data-agent-step|exl50u-device\.jpg/);
    assert.doesNotMatch(section, /<details\b[^>]*\sopen(?:[\s=>])/);
    if (en) assert.doesNotMatch(section, /[\u4e00-\u9fff]/);
  }
  const css = await readFile(new URL('../app/components/home/fusion-agent-loop.css', import.meta.url), 'utf8');
  for (const token of ['--color-ink', '--color-info-strong', '--color-accent-strong']) assert.ok(css.includes(`var(${token})`));
  assert.match(css, /max-width:800px/);
  assert.doesNotMatch(css, /animation:|@keyframes/);
});

test('homepage keeps scientific scope notes collapsed and presents confirmed rates in both languages', async () => {
  for (const en of [false, true]) {
    const response = await render('/', en ? { cookie: 'fusiondigital_locale=en' } : {});
    assert.equal(response.status, 200);
    const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    const visible = html.replace(/<details\b[^>]*>[\s\S]*?<\/details>/gi, '');
    assert.doesNotMatch(html, /<details\b[^>]*\sopen(?:[\s=>])/);
    assert.doesNotMatch(visible, /本网站不连接装置执行器|统计定义与逐炮|this website does not connect to device actuators/);
    assert.match(html, /未来系统概念|FUTURE SYSTEM CONCEPT/);
    assert.match(html, /架构愿景|Architecture vision/);
    assert.match(html, /EXL-50U 团队报告结果|RESULTS REPORTED BY THE EXL-50U TEAM/);
    for (const rate of ['53%', '70%', '73%', '94%']) assert.ok(visible.includes(rate));
    assert.match(html, /type="range" min="0" max="3" step="1"/);
    assert.equal((html.match(/class="ssPlotStage/g) ?? []).length, 4);
    assert.equal((html.match(/class="ssRatePoint/g) ?? []).length, 4);
    assert.equal((html.match(/class="ssRateLine/g) ?? []).length, 3);
  }
  assert.match(await htmlFor('/vision'), /class="fdSafetyGate"/);
  assert.match(await htmlFor('/control/exl50u'), /class="fdLoopNote"/);
});

test('hero illustrates confined reaction energy without presenting it as observed burning plasma', async () => {
  for (const en of [false, true]) {
    const response = await render('/', en ? { cookie: 'fusiondigital_locale=en' } : {});
    const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    const hero = html.match(/<section\b[^>]*id="top"[\s\S]*?<\/section>/)?.[0];
    assert.ok(hero);
    for (const layer of ['ssPlasmaVolume', 'ssPlasmaThermalCore', 'ssPlasmaReactions', 'ssReactionHalo', 'ssReactionLight']) assert.ok(hero.includes(`class="${layer}"`));
    assert.equal((hero.match(/class="ssReactionLight"/g) ?? []).length, 8);
    const grains = hero.match(/<g class="ssPlasmaGrains"[\s\S]*?<\/g>/)?.[0];
    assert.equal((grains?.match(/cx="\d+\.\d{2}" cy="\d+\.\d{2}"/g) ?? []).length, 40, 'grain coordinates must serialize at stable precision across server/browser');
    const fieldGradient = hero.match(/<linearGradient id="plasma-line"[\s\S]*?<\/linearGradient>/)?.[0];
    assert.match(fieldGradient, /--ss-field-line/);
    assert.match(fieldGradient, /--ss-field-highlight/);
    assert.doesNotMatch(fieldGradient, /--color-accent|--ss-plasma-core/);
    for (const layer of ['ssPlasmaField', 'ssPlasmaFieldGlow', 'ssPlasmaFieldCore']) {
      assert.match(hero, new RegExp(`class="${layer}"[^>]+stroke="url\\(#plasma-line\\)"`));
    }
    assert.match(hero, /class="ssPlasmaVolume"[^>]+stroke="url\(#plasma-heat\)"/);
    assert.match(hero, /class="ssPlasmaFilaments"[^>]+stroke="url\(#plasma-hot-core\)"/);
    assert.match(hero, /class="ssPlasmaStage"/);
    assert.doesNotMatch(hero, /var\(--color-(?:accent|info)/, 'plasma colors must not inherit the website brand palette');
    assert.match(hero, /产物沉积带来的自加热|deposited-product self-heating/);
    assert.match(hero, /不对应反应率、温度|not measured particle trajectories, reaction rates, temperatures/);
    assert.match(hero, /不表示已实现燃烧等离子体|not measured[\s\S]*an achieved burning plasma/);
    assert.match(hero, /聚变反应概念 · 非实测|FUSION REACTION CONCEPT · NOT MEASURED/);
    assert.doesNotMatch(hero, /<animate\b|<animateMotion\b|中子|包层|neutron|blanket/);
  }
  const motion = await readFile(new URL('../app/components/home/PlasmaTrajectories.tsx', import.meta.url), 'utf8');
  const styles = await readFile(new URL('../app/components/home/fusion-story.css', import.meta.url), 'utf8');
  assert.match(motion, /visible && !document.hidden/);
  assert.match(motion, /observer.disconnect\(\)/);
  const plasmaPalette = styles.match(/\.ssPlasma \{[^}]+\}/)?.[0];
  assert.match(plasmaPalette, /--ss-plasma-core:#fff8ff/);
  assert.match(plasmaPalette, /--ss-plasma-magenta:#ef36b9/);
  assert.match(plasmaPalette, /--ss-field-line:#377bff/);
  assert.doesNotMatch(plasmaPalette, /--color-|color-mix/);
  assert.match(styles, /data-active='true'\]\[data-paused='false'\]/);
  assert.match(styles, /prefers-reduced-motion:reduce\) \{ \.ssPlasmaBloom,\.ssPlasmaVolume,\.ssReactionHalo,\.ssReactionLight \{ animation:none/);
});

test('story diagrams preserve functional relations without claiming measured particle paths or achieved power', async () => {
  for (const en of [false, true]) {
    const response = await render('/', en ? { cookie: 'fusiondigital_locale=en' } : {});
    const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    for (const [from, to] of [
      ['plasma', 'engineering'], ['engineering', 'electricity'], ['electricity', 'auxiliary-systems'],
      ['FusionEvolve', 'FusionDigital'], ['FusionDigital', 'FusionControl'], ['device', 'digital-twin-and-agents'],
    ]) assert.ok(html.includes(`data-from="${from}" data-to="${to}"`), `${from} must connect to ${to}`);
    assert.match(html, /排热|rejects? heat|heat rejection/);
    assert.match(html, /启动或功率不足时|External electricity supplies startup or a deficit/);
    assert.match(html, /非实测粒子轨迹|not measured particle trajectories/);
    assert.match(html, /aria-labelledby="plasma-title plasma-description"/);
    assert.match(html, /aria-labelledby="growth-title growth-desc"/);
    assert.match(html, /href="https:\/\/www.iter.org\/faqs"/);
  }
  const motion = await readFile(new URL('../app/components/home/StoryControlTimeline.tsx', import.meta.url), 'utf8');
  const styles = await readFile(new URL('../app/components/home/fusion-story.css', import.meta.url), 'utf8');
  assert.match(motion, /if \(!playing \|\| !visible \|\| reducedMotion\) return/);
  assert.match(motion, /window\.clearTimeout\(timer\)/);
  assert.match(motion, /observer\.disconnect\(\)/);
  assert.match(motion, /media\.removeEventListener/);
  assert.match(motion, /setPlaying\(false\)/);
  assert.match(styles, /@media\(prefers-reduced-motion:reduce\)/);
  assert.doesNotMatch(motion, /setInterval|requestAnimationFrame/);
});

test('homepage architecture separates RSI, analytic MHD and synthetic tracking from experiment results', async () => {
  for (const en of [false, true]) {
    const response = await render('/', en ? { cookie: 'fusiondigital_locale=en' } : {});
    const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    const section = html.match(/<section\b[^>]*id="architecture"[\s\S]*?<\/section>/)?.[0];
    assert.ok(section);
    for (const layer of ['agent', 'twin', 'control']) assert.match(section, new RegExp(`data-layer="${layer}"`));
    assert.match(section, /递归自我改进|RECURSIVE SELF-IMPROVEMENT/);
    assert.match(section, /未通过，保留原版本|Retain if rejected/);
    assert.match(section, /Aₙ → Aₙ₊₁/);
    assert.match(section, /解析场示意 · 非求解结果|Analytic illustration · not solver output/);
    assert.match(section, /合成响应 · 非实验波形|Synthetic response · not an experiment/);
    assert.match(section, /在线推演目标|online inference target/);
    assert.match(section, /<canvas\b[^>]*aria-hidden="true"/);
    assert.doesNotMatch(section, /1\s*cm|34\s*keV|10\s*MW|ssLayerDiagram/);
    assert.equal((section.match(/aria-pressed="false"/g) ?? []).length, 3);
  }
});

test('architecture and EXL-50U detail pages retain evidence semantics and accessible chart fallback', async () => {
  const architecture = (await htmlFor('/vision')).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const html = (await htmlFor('/control/exl50u')).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  for (const id of ['exl50u-case', 'learning-loop']) {
    assert.equal((html.match(new RegExp(`id="${id}"`, 'g')) ?? []).length, 1);
  }
  assert.equal((architecture.match(/id="architecture"/g) ?? []).length, 1);
  for (const text of ['FusionEvolve', 'FusionDigital', 'FusionControl', '本网站不连接装置执行器']) {
    assert.ok(architecture.includes(text), `architecture page must retain ${text}`);
  }
  for (const text of ['700+', '786', '678', '606', '562', '2026 Q1', '53%', '70%', '73%', '94%', 'Operation']) {
    assert.ok(html.includes(text), `case page must retain ${text}`);
  }
  assert.match(html, /class="fdEvidenceFallback"/);
  assert.match(html, /<caption>用户提供的分阶段统计与确认成功率<\/caption>/);
  const source = await readFile(new URL('../app/components/home/home-content.ts', import.meta.url), 'utf8');
  assert.match(source, /total: 606, success: 562, failed: 33, operation: 11/);
  assert.match(source, /reportedRate: 73/);
  assert.match(source, /rateConfirmedOn: '2026-10-05'/);
  assert.doesNotMatch(html, /折线点暂不显示|口径待核验|rate omitted/);
  assert.doesNotMatch(source, /estimated-residual|cumulativeFloor|634/);
  assert.match(source, /verified: false/);
  const landing = await readFile(new URL('../app/components/home/ControlEvidence.tsx', import.meta.url), 'utf8');
  const chartOption = await readFile(new URL('../app/components/home/control-chart-option.ts', import.meta.url), 'utf8');
  assert.match(chartOption, /animation: false/, 'theme updates must not replay data-growth animations');
  assert.match(landing, /useChartTheme/);
  assert.match(html, /exl50u-control-20261001\.png/);
  assert.match(landing, /chart\?\.dispose\(\)/);
});

test('server-renders the EXL-50U to EHL-2 program roadmap', async () => {
  const html = await htmlFor('/roadmap');
  assert.doesNotMatch(html, /class="knowledgeBackLink"/, 'the promoted roadmap is a primary destination, not a Knowledge child page');
  assert.match(html, /EXL-50U 实验验证/);
  assert.match(html, /EHL-2 虚拟实验/);
  assert.match(html, /12 周/);
  assert.match(html, /6 个月/);
  assert.match(html, /data-echart="fusion-twin-system-support-map"/);
  assert.match(html, /data-echart="program-pillar-subroute-physics"/);
  assert.match(html, /data-echart="phase-1-program-roadmap"/);
  assert.match(html, /data-echart="phase-2-program-roadmap"/);
  assert.match(html, /五大专业环节如何支撑两期目标/);
  assert.match(html, /PROFESSIONAL SUBROUTE MAP/);
  assert.match(html, /专业覆盖 → 工具链 → 技术子路线 → 阶段交付/);
  assert.match(html, /节点列出专业范围、工具、技术链与交付物。候选工具须经装置基准题和适用域审查后确定。/);
  assert.match(html, /aria-label="位形与等离子体物理\s+路线阶段筛选"/);
  assert.match(html, /aria-label="位形与等离子体物理\s+技术子路线"/);
  assert.match(html, /位形与等离子体物理专业覆盖、候选工具链、技术子路线与一期二期交付的四层关系图/);
  assert.match(html, /专业覆盖—工具—子路线—交付映射/);
  assert.match(html, /候选工具与输入 \/ 输出/);
  for (const professionalTerm of [
    'FreeGSNKE / FIESTA / TokaMaker', 'DINA / MEQ', 'CHEASE / HELENA', 'ThinCurr/CARIDDI',
    'Ansys Mechanical/Abaqus', 'MARTe2', 'Simulink Coder / Simulink Real-Time',
    'CHERAB/Raysect/Tomotok', 'IMAS DD + IMAS-Python', 'content-addressed store',
  ]) assert.ok(html.includes(professionalTerm), `roadmap must server-render ${professionalTerm}`);
  assert.equal((html.match(/id="program-pillar-tab-/g) ?? []).length, 5);
  assert.equal((html.match(/aria-controls="program-pillar-detail"/g) ?? []).length, 5);
  assert.match(html, /id="program-pillar-detail"[^>]*role="region"|role="region"[^>]*id="program-pillar-detail"/);
  for (const pillar of ['位形与等离子体物理', '电磁、热与结构工程', '集成控制与虚拟调试', '诊断感知与状态重构', '数据、模型与证据基础设施']) assert.match(html, new RegExp(pillar));
  assert.match(html, /核心科学 \/ 工程问题/);
  assert.match(html, /不允许作出的结论/);
  assert.match(html, /关键路径/);
  assert.match(html, /条件式交付/);
  assert.match(html, /MDSplus \/ 权威档案 \/ 工程时序/);
  assert.match(html, /IMAS \+ 工程资产合同/);
  assert.match(html, /实际预电离源 \/ burn-through 模型/);
  assert.match(html, /问题专用线性响应/);
  assert.match(html, /17 MW NBI/);
  assert.match(html, /0 网页控机写通道/);
  assert.match(html, /展示成功 ≠ 科学验证/);
  assert.match(html, /数字孪生 ≠ 安全联锁/);
  assert.equal((html.match(/data-roadmap-module=/g) ?? []).length, 10);
  assert.match(html, /href="\/explore#domain-energy"/);
  assert.match(html, /href="\/explore#domain-auxiliary"/);
  assert.match(html, /href="\/explore#domain-hmi"/);
  assert.match(html, /href="\/data-foundation"/);
  assert.match(html, /href="\/explore#domain-integration"/);
  assert.match(html, /href="\/knowledge-graph"/);
  assert.match(html, /href="\/physics"/);
  assert.match(html, /href="\/engineering"/);
  assert.match(html, /href="\/control"/);
  assert.match(html, /href="\/diagnostics"/);
  assert.match(html, /href="\/ai"/);
  assert.doesNotMatch(html, /数字孪生替代|大模型直接控制/);
});

test('standalone knowledge-module pages return to the Knowledge graph', async () => {
  for (const route of ['/physics', '/engineering', '/control', '/diagnostics', '/data-foundation', '/ai']) {
    const html = await htmlFor(route);
    assert.match(html, /class="knowledgeBackLink"[^>]*href="\/knowledge-graph"|href="\/knowledge-graph"[^>]*class="knowledgeBackLink"/, `${route} must expose the Knowledge return link`);
  }
});

test('dedicated prototype page owns the public full-device workspace', async () => {
  const html = await htmlFor('/digital-prototype');
  assert.equal((html.match(/id="prototype-workspace"/g) ?? []).length, 1);
  assert.doesNotMatch(html, /data-echart="fusion-twin-system-map"/,
    'the full device workspace should not duplicate the independent research map');
  assert.match(html, /装置三维可视化/);
  assert.doesNotMatch(html, /装置、三维与 EFIT 联动|从顶部装置卡选择样机/);
  assert.match(html, /data-three-viewer="paramak-full-device"/);
  assert.match(html, /Paramak/);
  assert.match(html, /EXL(?:‑|-)?50U 2026 升级版/);
  assert.match(html, /EXL(?:‑|-)?50U 总装（2026(?:‑|-)?06(?:‑|-)?30）/);
  assert.match(html, /ITER 教育高精度模型/);
  assert.match(html, /EHL(?:‑|-)?2 初步设计模型/);
  assert.match(html, /简化派生实时三维/);
  assert.match(html, /高精度分片三维/);
  assert.match(html, /约半面数浏览器派生/);
  assert.match(html, /通用参数化 Tokamak 演示装配/);
  assert.match(html, /标准 \/ 高清 Meshopt GLB 5\.6 \/ 13\.4 MB/);
  assert.match(html, /2\.2 MB GLB[\s\S]*17 个稳定部件/);
  assert.match(html, /14\.2 MB Meshopt GLB[\s\S]*41 个法兰位姿[\s\S]*3 类诊断/);
  assert.match(html, /18 个 Meshopt GLB 分片[\s\S]*98\.5 MB/);
  assert.doesNotMatch(html, /class="deviceAuthority/);
  assert.match(html, /360°/);
  for (const removedWorkbenchCopy of [
    /MODEL COVERAGE/,
    /DIGITAL ASSET THREAD/,
    /CAE RESULT ENTRY/,
    /RESULT ADAPTER \/ PLANNED/,
    /叠加比较/,
    /DIVERTOR TOPOLOGY \/ VISUALIZATION-DERIVED/,
    /AXISYMMETRIC FLUX SURFACE \/ VISUALIZATION-DERIVED/,
    /PREVIEW SECURITY POLICY/,
    /科学与安全边界/,
    /预览交付与替换接口/,
  ]) assert.doesNotMatch(html, removedWorkbenchCopy);
  assert.match(html, /按需加载约 (?:<!-- -->)?2\.2(?:<!-- -->)? MB/);
  assert.doesNotMatch(html, /paramak-tokamak-demo-poster\.png/);
  assert.doesNotMatch(html, /iter-cad-private|127\.0\.0\.1/i);
  assert.doesNotMatch(html, /href=["'][^"']*\/models\/iter[^"']*\.glb/i,
    'the prototype page must not expose the ITER GLB as a direct download link');
  assert.doesNotMatch(html, /href=["'][^"']*\/models\/ehl2[^"']*\.glb/i,
    'the prototype page must not expose the EHL GLB as a direct download link');

  const catalog = JSON.parse(await readFile(
    new URL('../public/models/device-catalog.json', import.meta.url),
    'utf8',
  ));
  assert.equal(catalog.devices.length, 5);
  assert.deepEqual(
    catalog.devices.map((device) => device.id),
    ['paramak-full-device', 'exl-50u-2026-upgrade', 'exl50u-general-assembly-20260630', 'ehl-2-preliminary', 'iter-educational-model'],
  );
  assert.deepEqual(catalog.devices.map((device) => device.index), ['01', '02', '03', '04', '05']);
  assert.ok(
    html.indexOf('aria-controls="device-panel-ehl-2-preliminary"')
      < html.indexOf('aria-controls="device-panel-iter-educational-model"'),
    'EHL-2 must appear before ITER in the digital-prototype selector',
  );
  assert.equal(catalog.schemaVersion, '2.3');
  assert.equal((html.match(/role="tabpanel"/g) ?? []).length, catalog.devices.length,
    'SSR must preserve one tabpanel shell for every device summary tab');
  for (const [index, device] of catalog.devices.entries()) {
    const tabId = `device-tab-${device.id}`;
    const panelId = `device-panel-${device.id}`;
    const tabIdOffset = html.indexOf(`id="${tabId}"`);
    const tabStart = html.lastIndexOf('<button', tabIdOffset);
    const tabEnd = html.indexOf('</button>', tabIdOffset);
    assert.ok(tabIdOffset >= 0 && tabStart >= 0 && tabEnd > tabIdOffset,
      `${device.id} must render a local summary-card button`);
    const tabFragment = html.slice(tabStart, tabEnd);
    assert.ok(tabFragment.includes(device.deviceOverview), `${device.id} card must contain its own device overview`);
    assert.ok(tabFragment.includes(device.fileSummary), `${device.id} card must contain its own model/data-file summary`);
    assert.doesNotMatch(tabFragment, /授权|许可|PUBLIC|AUTHORIZED/i,
      `${device.id} summary card must not expose authorization or licensing copy`);
    assert.match(tabFragment, new RegExp(`aria-controls="${panelId}"`));

    const panelIdOffset = html.indexOf(`id="${panelId}"`);
    const panelStart = html.lastIndexOf('<div', panelIdOffset);
    const panelEnd = html.indexOf('>', panelIdOffset);
    assert.ok(panelIdOffset >= 0 && panelStart >= 0 && panelEnd > panelIdOffset,
      `${device.id} must render a tabpanel shell`);
    const panelTag = html.slice(panelStart, panelEnd + 1);
    assert.match(panelTag, /role="tabpanel"/);
    assert.match(panelTag, new RegExp(`aria-labelledby="${tabId}"`));
    if (index === 0) assert.doesNotMatch(panelTag, /\bhidden=/, 'the selected device panel must be visible');
    else assert.match(panelTag, /\bhidden=""/, `${device.id} panel must be hidden until its tab is selected`);
  }
  assert.equal(catalog.securityPolicy.showDownloadActions, false);
  assert.equal(catalog.securityPolicy.sourceCadDelivered, false);
  const generalAssemblyManifest = await readFile(
    new URL('../public/models/exl50u-general-assembly-v1/model-manifest.json', import.meta.url),
    'utf8',
  ).then(JSON.parse, (error) => { if (error?.code === 'ENOENT') return null; throw error; });
  const formalGeneralAssembly = generalAssemblyManifest !== null
    && generalAssemblyManifest.reviewCandidate === undefined;
  assert.equal(catalog.devices.filter((device) => device.viewer.manifestEndpoint !== null).length,
    formalGeneralAssembly ? 5 : 4);
  const generalAssembly = catalog.devices.find((device) => device.id === 'exl50u-general-assembly-20260630');
  assert.equal(generalAssembly.delivery, formalGeneralAssembly ? 'public-static' : 'local-only');
  assert.equal(generalAssembly.viewer.mode, formalGeneralAssembly ? 'real-3d' : 'metadata-only');
  assert.equal(generalAssembly.viewer.manifestEndpoint,
    formalGeneralAssembly ? '/models/exl50u-general-assembly-v1/model-manifest.json' : null);
  assert.equal(generalAssembly.viewer.turntableManifestEndpoint, null);
  assert.equal(generalAssembly.viewer.overlayEligible, false);
  assert.equal(generalAssembly.physicsOverlays.length, 0);
  assert.equal(generalAssembly.diagnosticWorkspace, null);
  if (formalGeneralAssembly) assert.doesNotMatch(generalAssembly.fileSummary, /当前无可加载 GLB/);
  else assert.match(generalAssembly.fileSummary, /当前无可加载 GLB/);
  const exl = catalog.devices.find((device) => device.id === 'exl-50u-2026-upgrade');
  assert.equal(exl.delivery, 'public-static');
  assert.equal(exl.viewer.mode, 'real-3d');
  assert.equal(exl.viewer.manifestEndpoint, '/device-assets/exl50u-interactive/model-manifest.json');
  assert.equal(exl.viewer.turntableManifestEndpoint, null);
  assert.equal(exl.viewer.overlayEligible, false);
  assert.equal(exl.physicsOverlays.length, 1);
  assert.equal(exl.physicsOverlays[0].kind, 'axisymmetric-equilibrium');
  assert.equal(exl.physicsOverlays[0].manifestEndpoint, '/device-data/exl50u-efit-v2/index.json');
  assert.equal(exl.physicsOverlays[0].defaultShot, 18303);
  assert.equal(exl.physicsOverlays[0].defaultTimeMs, 350);
  assert.ok(exl.facts.includes('12 个主要系统组件'));
  assert.ok(exl.facts.includes('10 炮 / 5,804 帧 EFIT · 18303 + 6 炮偏滤器拓扑'));
  assert.match(exl.copy, /12 个主要系统组件/);
  assert.match(exl.copy, /原始 CAD、STEP、完整磁通网格和工程权威模型不会由网站下发/);
  assert.match(exl.statement, /Browser-delivered geometry can be technically saved/);
  const iter = catalog.devices.find((device) => device.id === 'iter-educational-model');
  assert.equal(iter.delivery, 'public-static');
  assert.equal(iter.viewer.mode, 'real-3d');
  assert.equal(iter.viewer.manifestEndpoint, '/models/iter-public-simplified/model-manifest.json');
  assert.equal(iter.viewer.turntableManifestEndpoint, null);
  assert.equal(iter.viewer.overlayEligible, false);
  assert.equal(iter.physicsOverlays.length, 0);
  assert.ok(iter.facts.includes('18 个稳定部件'));
  assert.ok(iter.facts.includes('约 100 MB 分片高精度'));
  assert.match(iter.copy, /源 STEP、B-Rep、工程尺寸与工程权威模型不公开/);
  assert.match(iter.statement, /Project-owner-authorized public browser visualization derivative/);
  assert.match(iter.statement, /Browser-delivered geometry can be technically saved/);
  assert.match(iter.statement, /does not claim ITER Organization endorsement/);
  const ehl = catalog.devices.find((device) => device.id === 'ehl-2-preliminary');
  assert.equal(ehl.delivery, 'public-static');
  assert.equal(ehl.viewer.mode, 'real-3d');
  assert.equal(ehl.viewer.manifestEndpoint, '/models/ehl2-preliminary-v1/model-manifest.json');
  assert.equal(ehl.viewer.turntableManifestEndpoint, null);
  assert.equal(ehl.viewer.overlayEligible, false);
  assert.equal(ehl.physicsOverlays.length, 0);
  assert.ok(ehl.facts.includes('6 个稳定部件'));
  assert.ok(ehl.facts.some((fact) => /约 24[78] 万三角面 · [\d.]+ MB Meshopt/.test(fact)));
  assert.ok(ehl.facts.includes('保留源模型约 50% 面数'));
  assert.match(ehl.copy, /2026-08-12 EHL(?:‑|-)?2 初步 CAD 基线/);
  assert.match(ehl.copy, /源 GLB 不由网站下发/);
  assert.match(ehl.statement, /User-authorized public simplified derivative/);
  assert.match(ehl.statement, /retaining approximately 50% of source triangles/);
  assert.match(ehl.statement, /Browser-delivered geometry can be technically saved/);
  assert.ok(catalog.devices.filter((device) => device.id !== exl.id).every((device) => device.physicsOverlays.length === 0));
  assert.ok(catalog.devices.every((device) => !JSON.stringify(device).match(/iter-cad-private|ehl2-cad-private|127\.0\.0\.1|[A-Z]:\\/i)));
  assert.doesNotMatch(html, /下载 (?:STEP|GLB)/);

  const exlManifest = JSON.parse(await readFile(
    new URL('../public/models/exl50u-interactive/model-manifest.json', import.meta.url),
    'utf8',
  ));
  assert.equal(exlManifest.devicePackage.kind, 'public-simplified-derivative');
  assert.equal(exlManifest.devicePackage.authority, 'illustrative');
  assert.equal(exlManifest.access.classification, 'PUBLIC');
  assert.equal(exlManifest.access.redistributionAllowed, true);
  assert.equal(exlManifest.access.engineeringUseAllowed, false);
  assert.equal(exlManifest.assets.sourceCad, undefined);
  assert.equal(exlManifest.systems.length, 12);
  assert.equal(exlManifest.systems.flatMap((system) => system.parts).length, 12);
  assert.equal(new Set(exlManifest.systems.flatMap((system) => system.parts.map((part) => part.nodeName))).size, 12);

  const iterManifest = JSON.parse(await readFile(
    new URL('../public/models/iter-public-simplified/model-manifest.json', import.meta.url),
    'utf8',
  ));
  assert.equal(iterManifest.devicePackage.kind, 'public-simplified-derivative');
  assert.equal(iterManifest.devicePackage.authority, 'illustrative');
  assert.equal(iterManifest.access.classification, 'PUBLIC');
  assert.equal(iterManifest.access.redistributionAllowed, true);
  assert.equal(iterManifest.access.engineeringUseAllowed, false);
  assert.equal(iterManifest.schemaVersion, '1.3');
  assert.equal(iterManifest.assets.sourceCad, undefined);
  assert.equal(iterManifest.assets.webModels, undefined);
  assert.equal(iterManifest.assets.componentBundles?.[0]?.components.length, 18);
  assert.equal(iterManifest.visualizations?.analyticPlasma?.isEfit, false);
  assert.equal(iterManifest.visualizations?.analyticPlasma?.hasXPoint, false);
  assert.equal(iterManifest.assets.webModel, undefined);
  const iterParts = iterManifest.systems.flatMap((system) => system.parts);
  assert.equal(iterParts.length, 18);
  assert.equal(new Set(iterParts.map((part) => part.id)).size, 18);
  assert.equal(new Set(iterParts.map((part) => part.nodeName)).size, 18);
  assert.ok(iterParts.every((part) => /^ITER_PART__[a-z0-9-]+$/.test(part.nodeName)));
  assert.match(iterManifest.disclaimer, /(?:non-engineering|not an engineering|非工程)/i);

  const ehlManifest = JSON.parse(await readFile(
    new URL('../public/models/ehl2-preliminary-v1/model-manifest.json', import.meta.url),
    'utf8',
  ));
  assert.equal(ehlManifest.devicePackage.kind, 'public-simplified-derivative');
  assert.equal(ehlManifest.devicePackage.authority, 'illustrative');
  assert.equal(ehlManifest.access.classification, 'PUBLIC');
  assert.equal(ehlManifest.access.redistributionAllowed, true);
  assert.equal(ehlManifest.access.engineeringUseAllowed, false);
  assert.equal(ehlManifest.assets.sourceCad, undefined);
  assert.equal(ehlManifest.assets.webModels, undefined);
  assert.equal(ehlManifest.assets.componentBundles, undefined);
  assert.equal(ehlManifest.assets.webModel.path, '/models/ehl2-preliminary-v1/ehl2-preliminary.meshopt.glb');
  assert.ok(ehlManifest.assets.webModel.bytes > 0 && ehlManifest.assets.webModel.bytes <= 16 * 1024 * 1024);
  assert.equal(ehlManifest.assets.webModel.bytes, 14_219_976);
  assert.equal(ehlManifest.assets.webModel.sha256.toLowerCase(), '983c04152d78f5520e68646c31bde74557061df8d90862e07f649afff4040f07');
  assert.equal(ehlManifest.assets.webModel.triangles, 2_470_022);
  assert.equal(ehlManifest.assets.webModel.vertices, 1_227_655);
  assert.equal(ehlManifest.assets.webModel.decodedGpuBytes, 46_917_675);
  const ehlParts = ehlManifest.systems.flatMap((system) => system.parts);
  assert.equal(ehlParts.length, 6);
  assert.equal(new Set(ehlParts.map((part) => part.id)).size, 6);
  assert.equal(new Set(ehlParts.map((part) => part.nodeName)).size, 6);
  assert.ok(ehlParts.every((part) => /^EHL2_PART__[a-z0-9-]+$/.test(part.nodeName)));
  assert.match(ehlManifest.disclaimer, /(?:preliminary|not an engineering|non-authoritative|非工程|初步)/i);

  const manifest = JSON.parse(await readFile(
    new URL('../public/models/paramak-full-device/model-manifest.json', import.meta.url),
    'utf8',
  ));
  assert.equal(manifest.schemaVersion, '1.1');
  assert.equal(manifest.access.classification, 'PUBLIC');
  assert.equal(manifest.access.redistributionAllowed, true);
  assert.equal(manifest.devicePackage.authority, 'illustrative');
  assert.equal(manifest.generator.script.path, 'research/3d/generate_paramak_full_device.py');
  assert.match(manifest.generator.script.sha256, /^[A-F0-9]{64}$/);
  const generatorScript = await readFile(
    new URL('../research/3d/generate_paramak_full_device.py', import.meta.url),
  );
  assert.equal(createHash('sha256').update(generatorScript).digest('hex').toUpperCase(), manifest.generator.script.sha256);
  assert.equal(manifest.generator.conversion.converterVersion, '0.1.0');
  assert.equal(manifest.systems.flatMap((system) => system.parts).length, 17);
  assert.equal(manifest.assets.webModel.bytes, 2169812);
  assert.match(manifest.assets.webModel.sha256, /^[A-F0-9]{64}$/);
  assert.ok(manifest.coverage.notIncluded.includes('central solenoid'));
  assert.match(manifest.disclaimer, /not an engineering model of ITER, EXL-50U/);
});

test('prototype SSR keeps the EHL-2 DiagView2 evidence fallback readable in both locales', async () => {
  const chineseHtml = await htmlFor('/digital-prototype');
  const chineseNoScript = chineseHtml.match(/<noscript>([\s\S]*?EHL(?:‑|-)?2[\s\S]*?)<\/noscript>/)?.[1] ?? '';
  assert.match(chineseNoScript, /EHL(?:‑|-)?2 DiagView2 诊断分析合同/);
  assert.match(chineseNoScript, /交互几何、CAD BVH 与虚拟正向模型保持关闭/);
  assert.match(chineseNoScript, /PPT 五方案来源参考（不替代完整工作台）/);
  assert.match(chineseNoScript, /第 5 页：仅平面/);
  assert.equal((chineseNoScript.match(/<tr>/g) ?? []).length, 6,
    'the no-script table must retain one header plus all five PPT scenarios');
  assert.match(chineseNoScript, /role="region"[^>]*aria-label="诊断方案来源表"|aria-label="诊断方案来源表"[^>]*role="region"/);
  assert.match(chineseNoScript, /tabindex="0"/i);

  const englishResponse = await render('/digital-prototype', { cookie: 'fusiondigital_locale=en' });
  assert.equal(englishResponse.status, 200);
  const englishHtml = await englishResponse.text();
  const englishNoScript = englishHtml.match(/<noscript>([\s\S]*?EHL-2[\s\S]*?)<\/noscript>/)?.[1] ?? '';
  assert.match(englishNoScript, /EHL-2 DiagView2 diagnostic-analysis contract/);
  assert.match(englishNoScript, /Interactive geometry, CAD BVH and the virtual forward model remain off/);
  assert.match(englishNoScript, /Five PPT source references \(not a replacement for the full workbench\)/);
  assert.match(englishNoScript, /Slide 5: plan only/);
  assert.match(englishNoScript, /Diagnostic-scenario source table/);
  assert.doesNotMatch(englishPresentationText(englishNoScript), /\p{Script=Han}/u);
  assert.equal((englishNoScript.match(/<tr>/g) ?? []).length, 6);
});

test('digital-prototype is an independent page rather than a homepage redirect', async () => {
  const response = await render('/digital-prototype');
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('location'), null);
  const html = await response.text();
  assert.match(html, /id="prototype-workspace"/);
  const activeLinks = html.match(/<a(?=[^>]*href="\/digital-prototype")(?=[^>]*aria-current="page")(?=[^>]*data-primary-nav="prototype")[^>]*>/g) ?? [];
  assert.equal(activeLinks.length, 2, 'desktop and mobile prototype navigation entries must be active');
});

test('server-renders the consolidated platform architecture and technical roadmap', async () => {
  const html = await htmlFor('/platform');
  assert.match(html, /PLATFORM ARCHITECTURE \/ 2026/);
  assert.match(html, /公开投影面/);
  assert.match(html, /内网科学平台面/);
  assert.match(html, /实验实时面/);
  for (const contract of ['DeviceRevision', 'Shot / Signal', 'ArtifactManifest', 'SimulationRun', 'ResultManifest', 'AgentRun', 'Release']) {
    assert.match(html, new RegExp(contract.replace('/', '\\/')));
  }
  assert.match(html, /MDSplus/);
  assert.match(html, /PostgreSQL/);
  assert.match(html, /Kubernetes Jobs/);
  assert.match(html, /NATS JetStream/);
  assert.match(html, /href="\/FusionDigital-technical-roadmap-2026-08-15\.docx"/);
  assert.match(html, /href="\/platform"/);
  assert.doesNotMatch(html, /浏览器[^<]{0,80}(?:直接访问|直连)[^<]{0,40}PCS/);
});

test('server-renders the integrated-control and PCS research atlas', async () => {
  const html = await htmlFor('/control');
  assert.match(html, /INTEGRATED CONTROL &amp; PCS ATLAS/);
  assert.match(html, /T0–T9/);
  assert.match(html, /状态估计与实时诊断/);
  assert.match(html, /PCS、脉冲编排与验证基础设施/);
  assert.match(html, /href="\/fusion-integrated-control-research-report\.docx"/);
  assert.match(html, /href="\/data\/fusion-control-landscape\.json"/);
  assert.match(html, /href="\/fusion-control-paper-code-index\.csv"/);
  assert.match(html, /href="\/fusion-control-references\.bib"/);
  assert.match(html, /type="search"/);
  assert.match(html, /value="official-direct"/);
  assert.match(html, /value="E4"/);
  assert.match(html, /value="D4"/);
  assert.match(html, /EXL-50U/);
  assert.match(html, /EHL-2/);
  assert.match(html, /control-closed-loop-architecture-nature\.png/);
  assert.match(html, /control-task-timescale-nature\.png/);
  assert.match(html, /control-verification-ladder-nature\.png/);
  assert.match(html, /control-digital-twin-roadmap-nature\.png/);
  assert.match(html, /data-echart="control-task-timescale"/);
  assert.match(html, /data-echart="control-evidence-deployment-matrix"/);
  assert.match(html, /target="_blank"/);
  assert.match(html, /href="\/platform#contracts"/);
  assert.doesNotMatch(html, /07 \/ COLLABORATE|网页条目用于技术交流/);
});

test('server-renders the diagnostics and sensing research atlas', async () => {
  const html = await htmlFor('/diagnostics');
  assert.match(html, /诊断感知/);
  assert.match(html, /DIAGNOSTICS &amp; SENSING/);
  assert.match(html, /DG0/);
  assert.match(html, /DG11/);
  assert.match(html, /href="\/fusion-diagnostics-research-report\.docx"/);
  assert.match(html, /href="\/data\/fusion-diagnostics-landscape\.json"/);
  assert.match(html, /href="\/fusion-diagnostics-paper-code-index\.csv"/);
  assert.match(html, /href="\/fusion-diagnostics-references\.bib"/);
  assert.match(html, /href="\/data\/fusion-diagnostics-device-profiles\.json"/);
  assert.match(html, /type="search"/);
  assert.match(html, /EXL-50U/);
  assert.match(html, /EHL-2/);
  assert.match(html, /diagnostics-measurement-chain-nature\.png/);
  assert.match(html, /diagnostics-synthetic-loop-nature\.png/);
  assert.match(html, /diagnostics-digital-twin-architecture-nature\.png/);
  assert.match(html, /aria-label="按 DG0 到 DG11 筛选诊断目录"/);
  assert.match(html, /aria-label="按科学证据与部署责任筛选诊断目录"/);
  assert.match(html, /href="\/diagnostics\?task=DG0#catalog"/);
  assert.match(html, /href="\/diagnostics\?evidence=E4&amp;deployment=D4#catalog"/);
  assert.match(html, /诊断工作科学证据与部署责任矩阵/);
  assert.doesNotMatch(html, /fallbackAlt="聚变诊断实时治理与验证静态图"/);
  for (const chart of [
    'diagnostics-observation-model-decision-loop',
    'diagnostics-task-coverage',
    'diagnostics-evidence-deployment-matrix',
    'diagnostics-nested-timescales',
    'diagnostics-device-task-coverage',
    'diagnostics-digital-twin-roadmap',
  ]) assert.match(html, new RegExp(`data-echart="${chart}"`));
  assert.match(html, /href="\/diagnostics"[^>]*data-knowledge-module="diagnostics"[^>]*class="active"[^>]*>[\s\S]*?<span>诊断感知<\/span><\/a>/);
  assert.match(html, /target="_blank"/);
  assert.doesNotMatch(html, /METHOD &amp; LIMITS|如何严谨地使用本知识域/);
});

test('server-renders the fusion data-foundation evidence atlas with accessible chart fallbacks', async () => {
  const response = await render('/data-foundation', { cookie: 'fusiondigital_locale=zh-CN' });
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /08 \/ [^<]*聚变数据基座/);
  assert.match(html, /数据基座/);
  assert.match(html, /实验记录与仿真数据分别标识/);
  const verifiedCount = html.match(/>(\d+)<\/dt><dd>核验条目<\/dd>/);
  assert.ok(verifiedCount, 'the hero must publish the verified-record count');
  assert.match(html, /时间、几何、配置与不确定度/);
  assert.match(html, /<h2 id="data-implementation-title">实施路线<\/h2>/);
  assert.match(html, /科学与运行权限边界/);
  assert.match(html, /data-echart="fusion-data-foundation-architecture"/);
  assert.match(html, /data-echart="fusion-data-platform-landscape"/);

  // Both chart datasets remain readable in server-rendered HTML before ECharts hydrates.
  assert.match(html, /<caption>聚变数据架构与交付物<\/caption>/);
  assert.match(html, /<caption>聚变数据证据版图<\/caption>/);
  assert.match(html, /L0[\s\S]*?事实源与采集[\s\S]*?L7[\s\S]*?版本快照与证据发布/);

  for (const professionalBoundary of [
    'HDF5',
    'IMAS Data Dictionary',
    'MDSplus',
    'UDA / pyUDA',
    'fusionprov / W3C PROV',
    'ASME VVUQ',
    'JCGM GUM / VIM',
    'IAEA Fusion Data Lake',
  ]) assert.ok(html.includes(professionalBoundary), `data-foundation page must server-render ${professionalBoundary}`);

  assert.match(html, /id="catalog"/);
  assert.match(html, /role="search"/);
  const renderedRecords = (html.match(/class="dataRecord"/g) ?? []).length;
  assert.equal(Number(verifiedCount[1]), renderedRecords, 'the hero count and no-JS evidence catalogue must stay synchronized');
  assert.match(html, /适用边界与一手证据/);
  assert.match(html, /target="_blank"/);
  assert.match(html, /证据核验截止：(<!-- -->)?2026-08-19/);
  assert.match(html, /href="\/platform"/);
  assert.doesNotMatch(html, /Technical annotation|通用图表占位/);

  const workspaceNavLinks = html.match(/<a(?=[^>]*href="\/fusion-data")(?=[^>]*data-primary-nav="fusionData")[^>]*>/g) ?? [];
  assert.equal(workspaceNavLinks.length, 2, 'desktop and mobile navigation must expose the fusion data workspace from the data-foundation page');
  assert.ok(workspaceNavLinks.every((link) => !link.includes('aria-current="page"') && !link.includes('class="active"')), 'the data-foundation page must not mark the separate fusion data workspace as current');
  assert.equal((html.match(/<a(?=[^>]*data-knowledge-module="data")(?=[^>]*class="active")[^>]*>/g) ?? []).length, 2, 'the data-foundation knowledge module must remain active');
});

test('marks the independent fusion data workspace as the current primary navigation destination', async () => {
  const zhResponse = await render('/fusion-data', { cookie: 'fusiondigital_locale=zh-CN' });
  assert.equal(zhResponse.status, 200);
  const zhHtml = await zhResponse.text();
  const activeZhLinks = zhHtml.match(/<a(?=[^>]*href="\/fusion-data")(?=[^>]*class="active")(?=[^>]*aria-current="page")(?=[^>]*data-primary-nav="fusionData")[^>]*>聚变数据<\/a>/g) ?? [];
  assert.equal(activeZhLinks.length, 2, 'desktop and mobile navigation must both mark 聚变数据 as current');

  const enResponse = await render('/fusion-data', { cookie: 'fusiondigital_locale=en' });
  assert.equal(enResponse.status, 200);
  const enHtml = await enResponse.text();
  const activeEnLinks = enHtml.match(/<a(?=[^>]*href="\/fusion-data")(?=[^>]*class="active")(?=[^>]*aria-current="page")(?=[^>]*data-primary-nav="fusionData")[^>]*>DataPlatforms<\/a>/g) ?? [];
  assert.equal(activeEnLinks.length, 2, 'desktop and mobile navigation must both mark Fusion Data as current');
});

test('server-renders and validates diagnostics catalog URL filters', async () => {
  const filtered = await htmlFor('/diagnostics?task=DG1&evidence=E4&technique=MAGNETIC&device=DIII-D&code=official-direct&page=2&query=rtEFIT');
  assert.match(filtered, /class="active" aria-pressed="true" title="磁平衡、电流与位形">DG1/);
  assert.match(filtered, /value="MAGNETIC" selected=""/);
  assert.match(filtered, /value="DIII-D" selected=""/);
  assert.match(filtered, /value="E4" selected=""/);
  assert.match(filtered, /value="official-direct" selected=""/);
  assert.match(filtered, /type="search"[^>]*value="rtEFIT"|value="rtEFIT"[^>]*type="search"/);

  const invalid = await htmlFor('/diagnostics?task=INVALID&evidence=E9&technique=NOPE&device=NoSuchDevice&code=oops&page=-5&query=Tokamak');
  assert.match(invalid, /class="active" aria-pressed="true">全部/);
  assert.doesNotMatch(invalid, /value="NoSuchDevice" selected/);
  assert.match(invalid, /type="search"[^>]*value="Tokamak"|value="Tokamak"[^>]*type="search"/);
});

test('server-renders the physics simulation atlas', async () => {
  const html = await htmlFor('/physics');
  assert.match(html, /fusion-physics-simulation-report\.pdf/);
  assert.match(html, /integrated-twin-reference-architecture-nature\.png/);
  for (const chart of [
    'physics-decision-timescale',
    'physics-fidelity-latency',
    'physics-coupling-matrix',
    'integrated-framework-landscape',
    'integrated-framework-capability',
    'integrated-maturity-gap',
    'physics-digital-twin-roadmap',
  ]) assert.match(html, new RegExp(`data-echart="${chart}"`));
  assert.match(html, /href="\/engineering"/);
  assert.doesNotMatch(html, /不构成求解器排名|不代表官方评级|不是成熟度认证/);
});

test('server-renders the Tokamak engineering atlas with external tool links', async () => {
  const html = await htmlFor('/engineering');
  assert.match(html, /Tokamak/);
  assert.match(html, /55/);
  assert.match(html, /tokamak-engineering-simulation-report\.pdf/);
  assert.match(html, /engineering-twin-architecture-nature\.png/);
  assert.match(html, /phase1-engineering-twin-trust-chain\.png/);
  assert.match(html, /xjtu-engineering-digital-twin-phase1-brief\.docx/);
  for (const chart of [
    'engineering-domain-timescale',
    'engineering-tool-runtime-landscape',
    'engineering-digital-twin-roadmap',
  ]) assert.match(html, new RegExp(`data-echart="${chart}"`));
  assert.match(html, /target="_blank"/);
  assert.doesNotMatch(html, /不构成性能承诺|不构成项目进度承诺/);
});

test('server-renders the device construction-status observatory', async () => {
  const html = await htmlFor('/facilities');
  assert.match(html, /EXL-50U/);
  assert.match(html, /EHL-2/);
  assert.match(html, /ITER/);
  assert.match(html, /SPARC/);
  assert.match(html, /BEST/);
  assert.match(html, /target="_blank"/);
  assert.match(html, /href="\/platform#architecture"/);
  assert.doesNotMatch(html, /STATUS METHOD|纳入与核验规则/);
});

test('server-renders the AI-native fusion digital twin research page', async () => {
  const html = await htmlFor('/ai');
  assert.match(html, /FusionMAE/);
  assert.match(html, /TokaMind/);
  assert.match(html, /fusion-twin-agent-governed-loop-image2-v1\.webp/);
  assert.match(html, /智能原生聚变数字孪生/);
  assert.match(html, /确定性安全包络 · 权限门 · 人工批准/);
  assert.match(html, /aria-labelledby=/);
  assert.match(html, /aria-describedby=/);
  assert.match(html, /href="\/fusion-ai-native-research-report\.docx"/);
  assert.match(html, /href="\/data\/fusion-ai-native-landscape\.json"/);
  assert.match(html, /href="\/fusion-ai-native-paper-code-index\.csv"/);
  assert.match(html, /type="search"/);
  assert.match(html, /value="commercial-enabling"/);
  assert.match(html, /value="E4"/);
  for (const domain of [
    'PHYSICS',
    'ENGINEERING',
    'INTEGRATED CONTROL',
    'DIAGNOSTICS &amp; SENSING',
    'ENERGY CONVERSION',
    'AUXILIARY SYSTEMS',
    'DATA FOUNDATION',
    'HUMAN–MACHINE',
    'WHOLE-PLANT',
  ]) assert.match(html, new RegExp(domain));
  assert.match(html, /FUSION · TWIN · AGENT LOOP/);
  assert.match(html, /target="_blank"/);
  assert.match(html, /href="\/platform#architecture"/);
  assert.doesNotMatch(html, /METHOD &amp; LIMITS|如何使用这份图谱/);

  const englishResponse = await render('/ai', { cookie: 'fusiondigital_locale=en' });
  assert.equal(englishResponse.status, 200);
  const englishHtml = await englishResponse.text();
  assert.match(englishHtml, /AI-NATIVE FUSION DIGITAL TWIN/);
  assert.match(englishHtml, /Deterministic safety envelope · authorization gate · human approval/);
  assert.doesNotMatch(englishHtml, /智能原生聚变数字孪生|确定性安全包络/);
});

test('ships and server-renders the evidence-first knowledge graph', async () => {
  const snapshot = JSON.parse(await readFile(
    new URL('../public/data/fusion-knowledge-graph.json', import.meta.url),
    'utf8',
  ));
  assert.equal(snapshot.schemaVersion, '1.0');
  assert.equal(snapshot.statistics.nodes, snapshot.nodes.length);
  assert.equal(snapshot.statistics.edges, snapshot.edges.length);
  assert.ok(snapshot.nodes.length >= 1200);
  assert.ok(snapshot.edges.length >= 2000);
  assert.equal(new Set(snapshot.nodes.map((node) => node.id)).size, snapshot.nodes.length);
  assert.equal(new Set(snapshot.edges.map((edge) => edge.id)).size, snapshot.edges.length);
  assert.ok(snapshot.edges.every((edge) => snapshot.nodes.some((node) => node.id === edge.source)));
  assert.ok(snapshot.edges.every((edge) => snapshot.nodes.some((node) => node.id === edge.target)));
  for (const type of ['research', 'paper', 'code', 'device', 'tool', 'task', 'organization']) {
    assert.ok(snapshot.statistics.byType[type] > 0, `missing graph node type ${type}`);
  }
  for (const name of ['ITER', 'DIII-D', 'EXL-50U', 'EHL-2']) {
    assert.ok(snapshot.nodes.some((node) => node.type === 'device' && node.label === name), `missing graph device ${name}`);
  }
  assert.ok(snapshot.nodes.some((node) => node.type === 'tool' && node.label === 'DINA'));
  assert.ok(snapshot.nodes.some((node) => node.type === 'tool' && node.label.includes('CATIA')));
  assert.ok(snapshot.edges.some((edge) => edge.relation === 'SUPPORTED_BY' && edge.evidenceUrl));

  const html = await htmlFor('/knowledge-graph');
  assert.match(html, /FUSION KNOWLEDGE GRAPH/);
  assert.match(html, /data-echart="fusion-knowledge-graph"/);
  assert.match(html, /图谱来源说明/);
  assert.match(html, /href="\/data\/fusion-knowledge-graph\.json"/);
  assert.match(html, /节点上限/);
  assert.match(html, /1 跳 · 直接关系/);
  assert.match(html, /在智能体中继续/);
  assert.match(html, /aria-controls="fusion-agent-workspace"/);
  assert.match(html, /AI 助手.*对话与操作/s);
  assert.match(html, /href="\/platform#contracts"/);
  assert.doesNotMatch(html, /04 \/ GOVERNANCE|图谱是证据索引/);
});

test('ships and server-renders evidence-grounded knowledge search', async () => {
  const snapshot = JSON.parse(await readFile(
    new URL('../public/data/fusion-knowledge-index.json', import.meta.url),
    'utf8',
  ));
  assert.equal(snapshot.schemaVersion, '1.1.0');
  assert.equal(snapshot.statistics.total, snapshot.entries.length);
  assert.ok(snapshot.entries.length >= 1300);
  assert.ok(snapshot.statistics.byType.paper >= 400);
  assert.ok(snapshot.statistics.byType.code >= 300);
  assert.ok(snapshot.entries.some((entry) => entry.title === 'EXL-50U'));

  const html = await htmlFor('/search');
  assert.match(html, /AI-NATIVE KNOWLEDGE/);
  assert.match(html, /检索与问答说明/);
  assert.match(html, /在侧栏继续提问/);
  assert.match(html, /aria-controls="fusion-agent-workspace"/);
  assert.match(html, /AI 助手.*对话与操作/s);
  assert.match(html, /证据不足时不生成结论/);
  assert.match(html, /href="\/platform#contracts"/);
  assert.doesNotMatch(html, /03 \/ TRUST BOUNDARY|当前能力边界/);
});

test('server-renders the identity-aware account entry without exposing credentials', async () => {
  const html = await htmlFor('/account');
  assert.match(html, /ACCOUNT &amp; ACCESS/);
  assert.match(html, /REGISTER &amp; SIGN IN/);
  assert.match(html, /href="\/signin-with-chatgpt\?return_to=%2Faccount"/);
  assert.match(html, /使用 ChatGPT 注册 \/ 登录/);
  assert.match(html, /模型密钥仅存服务端，不返回浏览器。/);
  assert.match(html, /href="\/account"[^>]*aria-label="账户中心"/);
  assert.doesNotMatch(html, /href="https:\/\/fusion-physics-atlas-2026\.tianyuanliu1992\.chatgpt\.site\/account"/);
  assert.match(html, /href="\/platform#architecture"/);
  assert.doesNotMatch(html, /02 \/ SECURITY BOUNDARY/);
  assert.doesNotMatch(html, /(?:OPENAI|ANTHROPIC|DEEPSEEK|MOONSHOT)_API_KEY|sk-[A-Za-z0-9_-]{16,}/);
});

test('server-renders the signed-out research review boundary without D1 access', async () => {
  const html = await htmlFor('/research-review');
  assert.match(html, /GOVERNED RESEARCH AGENT/);
  assert.match(html, /智能体发现候选。<br\s*\/><em>人工负责发布。<\/em>/);
  assert.match(html, /href="\/signin-with-chatgpt\?return_to=%2Fresearch-review"/);
  assert.match(html, /“接受”不等于“发布”|接受.*不等于.*发布/);
  assert.doesNotMatch(html, /(?:OPENAI|ANTHROPIC|DEEPSEEK|MOONSHOT)_API_KEY|sk-[A-Za-z0-9_-]{16,}/);
});
