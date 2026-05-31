import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const profileSource = await readFile(new URL('../src/data/profile.js', import.meta.url), 'utf8');
const appSource = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
const stageSource = await readFile(new URL('../src/components/stage/ScrollStage.jsx', import.meta.url), 'utf8');
const overlaySource = await readFile(new URL('../src/components/stage/EditorialOverlay.jsx', import.meta.url), 'utf8');
const cssSource = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
const tokensSource = await readFile(new URL('../src/styles/design-tokens.css', import.meta.url), 'utf8');

assert.ok(pkg.dependencies.gsap, 'gsap dependency is required for ScrollTrigger timelines');
assert.ok(pkg.dependencies['@gsap/react'], '@gsap/react dependency is required for React-safe GSAP setup');
assert.ok(pkg.dependencies.lenis, 'Lenis is required for smooth gallery scrolling');
assert.ok(pkg.dependencies['@14islands/r3f-scroll-rig'], 'r3f-scroll-rig is required to keep DOM guides and WebGL art synchronized');
assert.match(appSource, /ScrollStage/, 'App should render the Three.js scroll stage');
assert.match(appSource, /EditorialOverlay/, 'App should render synchronized editorial overlay content');
assert.match(appSource, /IntroCurtain/, 'App should render a strong entry animation');
assert.match(appSource, /CursorSpotlight/, 'App should render an improved cursor interaction layer');
assert.match(appSource, /Lenis/, 'App should drive the portfolio with Lenis smooth scrolling');
assert.match(stageSource, /@14islands\/r3f-scroll-rig/, 'ScrollStage should use r3f-scroll-rig for scroll/WebGL synchronization');
assert.match(stageSource, /GalleryHall/, 'ScrollStage should render a dense gallery hall environment');
assert.match(stageSource, /LightRibbon/, 'ScrollStage should render floor or ceiling light ribbons');
assert.match(stageSource, /coverUv/, 'image shader should cover/crop images by aspect ratio instead of stretching them');
assert.match(overlaySource, /guide-panel/, 'EditorialOverlay should use side guide panels rather than overlay cards');
assert.doesNotMatch(overlaySource, /copy-card/, 'EditorialOverlay should not use blocking copy-card overlays');
assert.doesNotMatch(cssSource, /copy-card/, 'CSS should not keep old copy-card overlay styling');
assert.doesNotMatch(cssSource + tokensSource + stageSource, /#292919/i, 'old dark green palette should be removed from active styles');
assert.doesNotMatch(stageSource, /pos\.z \+= wave/, 'project images should not use obvious wave geometry distortion');
assert.doesNotMatch(stageSource, /float displacement/, 'project images should not use constant sine displacement that makes images look wavy');

const requiredContent = [
  'Z Image Air',
  '空灵感 8K',
  '可灵 AI',
  'GPTImage2',
  'Runninghub',
  '人物替换',
  '螺旋丸',
  '完整项目代码库',
  '小红书 3000 粉丝',
  '网易燕云十六声签约创作者',
  '/images/avatar.jpg',
  '/images/ziran-character.jpg',
  '/images/jianlai-assets.jpg',
  '/images/yanyun-swap.jpg',
];

for (const text of requiredContent) {
  assert.match(profileSource, new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `profile content should include ${text}`);
}

for (const visualKey of ['visual:', 'side:', 'depth:', 'focalPoint:', 'accent:']) {
  assert.match(profileSource, new RegExp(visualKey), `profile projects should include ${visualKey}`);
}

console.log('portfolio regression checks passed');
