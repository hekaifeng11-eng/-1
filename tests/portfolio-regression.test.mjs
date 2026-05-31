import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const profileSource = await readFile(new URL('../src/data/profile.js', import.meta.url), 'utf8');
const appSource = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
const stageSource = await readFile(new URL('../src/components/stage/ScrollStage.jsx', import.meta.url), 'utf8');
const overlaySource = await readFile(new URL('../src/components/stage/EditorialOverlay.jsx', import.meta.url), 'utf8');
const introSource = await readFile(new URL('../src/components/stage/IntroCurtain.jsx', import.meta.url), 'utf8');
const cursorSource = await readFile(new URL('../src/components/stage/CursorSpotlight.jsx', import.meta.url), 'utf8');
const cssSource = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
const tokensSource = await readFile(new URL('../src/styles/design-tokens.css', import.meta.url), 'utf8');

async function readSrcTree(dirUrl) {
  const entries = await readdir(dirUrl, { withFileTypes: true });
  const chunks = [];

  for (const entry of entries) {
    const child = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, dirUrl);
    if (entry.isDirectory()) {
      chunks.push(await readSrcTree(child));
    } else if (entry.name.endsWith('.js') || entry.name.endsWith('.jsx') || entry.name.endsWith('.css')) {
      chunks.push(await readFile(child, 'utf8'));
    }
  }

  return chunks.join('\n');
}

const allSource = await readSrcTree(new URL('../src/', import.meta.url));

assert.ok(pkg.dependencies.gsap, 'gsap dependency is required for ScrollTrigger timelines');
assert.ok(pkg.dependencies['@gsap/react'], '@gsap/react dependency is required for React-safe GSAP setup');
assert.ok(pkg.dependencies.lenis, 'Lenis is required for smooth gallery scrolling');
assert.ok(pkg.dependencies['@14islands/r3f-scroll-rig'], 'r3f-scroll-rig is required to keep DOM guides and WebGL art synchronized');
assert.ok(pkg.dependencies['@react-three/fiber'], 'React Three Fiber is required for the immersive gallery stage');
assert.ok(pkg.dependencies.three, 'Three.js is required for shader and proximity effects');

assert.match(appSource, /ScrollStage/, 'App should render the Three.js scroll stage');
assert.match(appSource, /EditorialOverlay/, 'App should render synchronized editorial overlay content');
assert.match(appSource, /IntroCurtain/, 'App should render a strong entry animation');
assert.match(appSource, /CursorSpotlight/, 'App should render the camera/proximity cursor layer');
assert.match(appSource, /Lenis/, 'App should drive the portfolio with Lenis smooth scrolling');

assert.match(stageSource, /@14islands\/r3f-scroll-rig/, 'ScrollStage should use r3f-scroll-rig for scroll/WebGL synchronization');
assert.match(stageSource, /CandyGalleryWorld/, 'ScrollStage should render the dopamine gallery world');
assert.match(stageSource, /DeconstructedArtwork/, 'ScrollStage should deconstruct and recompose each artwork');
assert.match(stageSource, /ProximityField/, 'ScrollStage should include a proximity-driven interaction field');
assert.match(stageSource, /uProximity/, 'image shader should react to pointer proximity');
assert.match(stageSource, /uDeconstruct/, 'image shader should expose scroll-driven deconstruction');
assert.match(stageSource, /coverUv/, 'image shader should cover/crop images by aspect ratio instead of stretching them');

assert.match(overlaySource, /guide-panel/, 'EditorialOverlay should use side guide panels rather than overlay cards');
assert.doesNotMatch(overlaySource, /copy-card/, 'EditorialOverlay should not use blocking copy-card overlays');
assert.doesNotMatch(cssSource, /copy-card/, 'CSS should not keep old copy-card overlay styling');

assert.match(profileSource, /galleryTheme/, 'profile should define the shared dopamine gallery theme');
assert.match(profileSource, /motionMood/, 'projects should define motion moods for chapter-specific animation');
assert.match(profileSource, /deconstruct:/, 'projects should define artwork deconstruction settings');
assert.match(profileSource, /proximity:/, 'projects should define pointer proximity settings');

assert.match(introSource, /generation-shard/, 'IntroCurtain should render generation burst shards');
assert.match(introSource, /data-intro-shard/, 'IntroCurtain should animate image-generation shards');
assert.match(cursorSource, /camera-field/, 'cursor layer should behave like a camera/proximity field');
assert.match(cursorSource, /--proximity-x/, 'cursor layer should publish proximity coordinates');

assert.doesNotMatch(appSource + stageSource + cssSource + tokensSource, /#292919/i, 'old dark green palette should be removed from active styles');
assert.doesNotMatch(appSource + stageSource + cssSource + tokensSource, /#080807/i, 'old black gallery background should not remain as an active theme color');
assert.doesNotMatch(appSource + stageSource + cssSource + tokensSource, /#d65a2a/i, 'old warm red accent should be replaced by dopamine accents');
assert.doesNotMatch(stageSource, /pos\.z \+= wave/, 'project images should not use obvious wave geometry distortion');
assert.doesNotMatch(stageSource, /float displacement/, 'project images should not use constant sine displacement that makes images look wavy');
assert.doesNotMatch(allSource, /Particles/, 'old particle-dot concept should be removed');
assert.doesNotMatch(allSource, /pointsMaterial/, 'the site should not rely on particle-dot visuals');

const mojibakePattern = /(绌虹伒|鍙伒|瑙嗛|浣滃搧|鐨勪汉|铻烘棆|瀹屾暣|灏忕孩涔|缃戞槗)/;
assert.doesNotMatch(profileSource, mojibakePattern, 'profile text should not contain mojibake-style Chinese corruption');

const requiredContent = [
  '何凯锋',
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

for (const visualKey of ['visual:', 'side:', 'depth:', 'focalPoint:', 'palette:', 'motionMood:', 'deconstruct:', 'proximity:']) {
  assert.match(profileSource, new RegExp(visualKey), `profile projects should include ${visualKey}`);
}

console.log('portfolio regression checks passed');
