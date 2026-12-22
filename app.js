import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const WHATSAPP_NUMBER = '917432934247';

const CHAPTERS = [
  {
    kicker: 'Chapter 1 of 5',
    title: 'Wake up to the hills',
    body: 'Sittong Valley Homestay is nestled amidst terraced tea gardens and pine forests in the North Bengal hills. Wake up to direct 180° views of Mount Kanchenjunga, home-cooked local meals, and misty mountain sunrises.',
    pills: ['180° Mountain View', 'Home Cooked Meals', 'Direct WhatsApp Booking', 'Hillside retreat, updated 2024'],
  },
  {
    kicker: 'Chapter 2 of 5',
    title: 'Through the door, into your room',
    body: 'Step through the timber front door into seasoned Himalayan pine walls, a cozy king-size wooden bed with warm woollen quilts, bedside reading lamps, and quiet mountain-facing windows.',
    pills: ['King Wooden Bed', 'Pinewood Walls', 'Woollen Quilts', 'Warm Bedside Lamps'],
  },
  {
    kicker: 'Chapter 3 of 5',
    title: 'Dining hearth & amenities',
    body: 'Gather around the warm stone hearth and timber dining table for steaming momos and thukpa. Every room includes a room heater, electric kettle, 50 Mbps fibre Wi-Fi, and 24×7 hot geyser water.',
    pills: ['Home-Cooked Meals', 'Room Heater & Kettle', '50 Mbps Fibre Wi-Fi', '24×7 Hot Water'],
  },
  {
    kicker: 'Chapter 4 of 5',
    title: 'Step out onto the balcony',
    body: 'Open the French balcony doors onto your private cantilevered wooden deck with cane chairs, Darjeeling first-flush tea, terracotta flower pots, and tea-garden slopes stretching below.',
    pills: ['Private Wooden Balcony', 'Tea Garden Trails', 'Morning Tea Deck'],
  },
  {
    kicker: 'Chapter 5 of 5',
    title: 'Sunrise over Kanchenjunga',
    body: 'From the edge of the sunrise terrace, watch first light turn Mount Kanchenjunga copper gold above drifting valley mist—just you, the pines, and warm mountain air.',
    pills: ['180° Kanchenjunga', 'Bonfire Evenings', '4,200 ft Elevation'],
  },
];

const COTTAGES = {
  sittong: {
    name: 'Sittong Valley Homestay',
    elevation: '4,200 ft',
    delta: 0,
    avail: { attic: '2 open', balcony: '1 open', cottage: '1 open' },
    elevNote: '180° Kanchenjunga view from Upper Sittong ridge, 4,200 ft.',
  },
  kurseong: {
    name: 'Kurseong Pine Cottage',
    elevation: '4,860 ft',
    delta: 200,
    avail: { attic: '1 open', balcony: '1 open', cottage: 'On request' },
    elevNote: 'Misty Dow Hill pine forest ridge in Kurseong, 4,860 ft.',
  },
  kalimpong: {
    name: 'Kalimpong Ridge House',
    elevation: '4,100 ft',
    delta: 0,
    avail: { attic: '2 open', balcony: '2 open', cottage: '1 open' },
    elevNote: 'Deolo Hill sunrise panorama over Kalimpong, 4,100 ft.',
  },
  takdah: {
    name: 'Takdah Tea Bungalow',
    elevation: '5,100 ft',
    delta: 400,
    avail: { attic: '1 open', balcony: '1 open', cottage: '1 open' },
    elevNote: 'Heritage tea estate bungalow in Takdah, 5,100 ft.',
  },
};

const ROOMS = {
  attic: { name: 'Mist Attic Room', size: '22 m²', base: 2400 },
  balcony: { name: 'Kanchenjunga Balcony', size: '30 m²', base: 3400 },
  cottage: { name: 'Family Ridge Suite', size: '42 m²', base: 4800 },
};

const inrFormat = new Intl.NumberFormat('en-IN');
function inr(amount) {
  return `₹${inrFormat.format(Math.round(amount))}`;
}

function waUrl(text) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

/* --------------------------------------------------------------------------
 * 1. Sticky Header & Floating WhatsApp Position
 * ------------------------------------------------------------------------*/
function initHeader() {
  const header = document.getElementById('top');
  const homestay = document.getElementById('homestay');
  if (!header || !homestay) return;

  const update = () => {
    const pastHero = homestay.getBoundingClientRect().top <= 72;
    header.classList.toggle('light', pastHero);
    document.body.classList.toggle('past-hero', pastHero);
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
}

/* --------------------------------------------------------------------------
 * 2. Scroll Reveals & Amenities Bar Animation
 * ------------------------------------------------------------------------*/
function initReveals() {
  const items = document.querySelectorAll('.rv');
  const bars = document.getElementById('bars');

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach((el) => el.classList.add('in'));
    if (bars) bars.classList.add('is-in');
    return;
  }

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        if (entry.target.id === 'amenities' && bars) {
          bars.classList.add('is-in');
        }
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.14 }
  );

  items.forEach((el) => obs.observe(el));
}

/* --------------------------------------------------------------------------
 * 3. Procedural PBR Canvas Textures for Realistic Timber, Stone, Roof & Mist
 * ------------------------------------------------------------------------*/
function makeWoodTexture(baseHex, grainHex, planks = 6) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 512 / planks;
  for (let p = 0; p < planks; p++) {
    const y0 = p * plankH;
    ctx.fillStyle = `rgba(0,0,0,${(p % 3) * 0.035})`;
    ctx.fillRect(0, y0, 512, plankH);

    // Fine wood grain lines
    ctx.strokeStyle = grainHex;
    ctx.lineWidth = 1.4;
    for (let g = 0; g < 16; g++) {
      ctx.globalAlpha = 0.08 + (g % 4) * 0.04;
      ctx.beginPath();
      const gy = y0 + (g / 16) * plankH;
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(170, gy + Math.sin(g + p) * 4, 340, gy - Math.cos(g) * 4, 512, gy);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Plank seam
    ctx.fillStyle = 'rgba(20, 10, 4, 0.42)';
    ctx.fillRect(0, y0, 512, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeStoneTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#47433E';
  ctx.fillRect(0, 0, 512, 512);

  const shades = ['#6B655D', '#5B554E', '#797268', '#514C46', '#827A6E'];
  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    let x = (r % 2) * -32;
    while (x < 512) {
      const w = 54 + ((r * 37 + x * 13) % 48);
      ctx.fillStyle = shades[Math.abs(r * 7 + x) % shades.length];
      ctx.beginPath();
      ctx.roundRect(x + 3, r * rowH + 3, w - 6, rowH - 6, 8);
      ctx.fill();
      x += w;
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRoofTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4B281E';
  ctx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(x, 0, 6, 256);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x + 8, 0, 6, 256);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeVelvetCurtainTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, '#4E190F');
  g.addColorStop(0.5, '#6E2719');
  g.addColorStop(1, '#44150D');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);

  // Fine woven velvet vertical ribbing
  for (let x = 0; x < c.width; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(255,220,200,0.04)' : 'rgba(15,5,2,0.14)';
    ctx.fillRect(x, 0, 2, c.height);
  }

  // Subtle gold woven trim at hem
  ctx.fillStyle = 'rgba(231, 180, 90, 0.72)';
  ctx.fillRect(0, 482, c.width, 5);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMistTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 64, 12, 128, 64, 120);
  g.addColorStop(0, 'rgba(255, 248, 240, 0.45)');
  g.addColorStop(0.5, 'rgba(244, 237, 228, 0.16)');
  g.addColorStop(1, 'rgba(244, 237, 228, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);
  return new THREE.CanvasTexture(c);
}

function makeFoliageTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2F4D25';
  ctx.fillRect(0, 0, 256, 256);

  const greens = ['#3C632D', '#4D7838', '#253E1D', '#5D8A41'];
  for (let i = 0; i < 420; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    ctx.fillStyle = greens[i % greens.length];
    ctx.beginPath();
    ctx.ellipse(x, y, 7 + (i % 5), 4 + (i % 3), (i % 6) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* --------------------------------------------------------------------------
 * 4. Photorealistic Mountain Backdrop + Lush Hillside + Detailed 3D Homestay
 * ------------------------------------------------------------------------*/
function buildRealMountainBackdrop(scene) {
  const loader = new THREE.TextureLoader();
  const vistaTex = loader.load('./assets/kanchenjunga-vista.jpg');
  vistaTex.colorSpace = THREE.SRGBColorSpace;

  // Gently curved panoramic cyclorama displaying the real Himalayan & tea-garden photograph
  const panoGeo = new THREE.CylinderGeometry(36, 36, 28, 48, 1, true, Math.PI * 0.62, Math.PI * 0.76);
  panoGeo.scale(-1, 1, 1); // Render inside surface facing camera
  const panoMat = new THREE.MeshBasicMaterial({
    map: vistaTex,
    side: THREE.FrontSide,
    depthWrite: true,
  });
  const pano = new THREE.Mesh(panoGeo, panoMat);
  pano.position.set(0, 3.4, 5.5);
  scene.add(pano);

  // Lush hillside grass/tea slope under the homestay blending into the photograph
  const foliageTex = makeFoliageTexture();
  const slopeGeo = new THREE.PlaneGeometry(24, 15, 32, 24);
  slopeGeo.rotateX(-Math.PI / 2);
  const sPos = slopeGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const x = sPos.getX(i);
    const z = sPos.getZ(i);
    // Gentle rolling tea garden slope falling off toward the valley (-Z) and left
    const y = Math.sin(x * 0.35) * 0.16 - Math.max(0, -z - 2.2) * 0.38 - Math.max(0, -x - 1.0) * 0.18;
    sPos.setY(i, y);
  }
  slopeGeo.computeVertexNormals();

  const slopeMat = new THREE.MeshStandardMaterial({
    map: foliageTex,
    bumpMap: foliageTex,
    bumpScale: 0.12,
    roughness: 0.92,
  });
  const slope = new THREE.Mesh(slopeGeo, slopeMat);
  slope.position.set(2.2, -1.22, -0.8);
  scene.add(slope);

  // Organic lush tea bushes & mountain shrubs framing the homestay deck
  const bushMatA = new THREE.MeshStandardMaterial({ map: foliageTex, color: 0x628c45, roughness: 0.88 });
  const bushMatB = new THREE.MeshStandardMaterial({ map: foliageTex, color: 0x436932, roughness: 0.9 });
  const bushSpots = [
    [-0.9, -1.0, 2.1, 0.85],
    [-1.6, -1.1, 0.8, 1.05],
    [-1.4, -1.2, -1.4, 0.95],
    [5.8, -1.05, 1.8, 1.1],
    [6.3, -1.15, -0.9, 1.2],
    [5.5, -1.35, -3.5, 1.0],
    [0.2, -1.45, -4.4, 0.9],
  ];
  bushSpots.forEach(([bx, by, bz, s], idx) => {
    const cluster = new THREE.Group();
    cluster.position.set(bx, by, bz);
    cluster.scale.setScalar(s);
    for (let k = 0; k < 4; k++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.46 + (k % 2) * 0.14, 14, 12),
        idx % 2 === 0 ? bushMatA : bushMatB
      );
      puff.position.set((k - 1.5) * 0.34, (k % 2) * 0.14, ((k * 2) % 3 - 1) * 0.25);
      puff.scale.set(1.2, 0.72, 1.05);
      cluster.add(puff);
    }
    scene.add(cluster);
  });

  // Soft drifting morning mist wisps
  const mistTex = makeMistTexture();
  const mistMat = new THREE.MeshBasicMaterial({
    map: mistTex,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const mistLayers = [];
  [
    [-7.5, 0.3, -11, 13, 3.8],
    [7.2, 0.9, -13, 14, 4.2],
    [-1.5, -0.3, -8.5, 11, 3.0],
  ].forEach(([mx, my, mz, mw, mh]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), mistMat);
    m.position.set(mx, my, mz);
    scene.add(m);
    mistLayers.push({ mesh: m, baseX: mx });
  });

  return mistLayers;
}

function buildDetailedHomestay(scene) {
  const cabin = new THREE.Group();
  // Positioned right-center on the green tea hillside, leaving left/upper sky open for Kanchenjunga!
  cabin.position.set(2.3, -0.95, -0.4);
  scene.add(cabin);

  const plankTex = makeWoodTexture('#9B6B44', '#5B371C', 7);
  const darkWoodTex = makeWoodTexture('#4D2D1C', '#29150A', 5);
  const wallWoodTex = makeWoodTexture('#C79C71', '#8C623B', 8);
  const stoneTex = makeStoneTexture();
  const roofTex = makeRoofTexture();

  const timberDark = new THREE.MeshStandardMaterial({
    map: darkWoodTex,
    bumpMap: darkWoodTex,
    bumpScale: 0.03,
    roughness: 0.74,
  });
  const pineDeck = new THREE.MeshStandardMaterial({
    map: plankTex,
    bumpMap: plankTex,
    bumpScale: 0.035,
    roughness: 0.68,
  });
  const pineWall = new THREE.MeshStandardMaterial({
    map: wallWoodTex,
    bumpMap: wallWoodTex,
    bumpScale: 0.03,
    roughness: 0.72,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    bumpMap: stoneTex,
    bumpScale: 0.08,
    roughness: 0.9,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: roofTex,
    bumpMap: roofTex,
    bumpScale: 0.05,
    roughness: 0.72,
  });

  const creamLinen = new THREE.MeshStandardMaterial({ color: 0xf4eadc, roughness: 0.85 });
  const madderFabric = new THREE.MeshStandardMaterial({ color: 0x9c3a24, roughness: 0.85 });
  const mossFabric = new THREE.MeshStandardMaterial({ color: 0x4f6137, roughness: 0.86 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe7b45a, roughness: 0.35, metalness: 0.45 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xdcebf7,
    transparent: true,
    opacity: 0.28,
    roughness: 0.1,
    metalness: 0.1,
  });
  const warmGlow = new THREE.MeshStandardMaterial({
    color: 0xfff3da,
    emissive: 0xffc466,
    emissiveIntensity: 1.65,
    roughness: 0.3,
  });

  // Stone masonry foundation + timber veranda deck
  const foundation = new THREE.Mesh(new RoundedBoxGeometry(6.8, 0.42, 4.6, 2, 0.05), stoneMat);
  foundation.position.set(0, 0.18, 0);
  cabin.add(foundation);

  const woodFloor = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.1, 4.2), pineDeck);
  woodFloor.position.set(0, 0.43, 0);
  cabin.add(woodFloor);

  // Stone entry steps leading up to the front wooden door (at x = -1.1, z = +1.85)
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(new RoundedBoxGeometry(1.55, 0.15, 0.42, 2, 0.03), stoneMat);
    step.position.set(-1.1, 0.08 + s * 0.13, 2.7 - s * 0.34);
    cabin.add(step);
  }

  // Front porch overhang & warm welcoming lantern
  const porchPosts = [-2.9, -0.25, 2.9];
  porchPosts.forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.5, 0.14), timberDark);
    post.position.set(px, 1.65, 2.02);
    cabin.add(post);
  });

  const porchLantern = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), warmGlow);
  porchLantern.position.set(-0.4, 2.38, 1.98);
  cabin.add(porchLantern);

  // Front timber wall with doorway opening (-1.62 .. -0.56) & mullioned window (+1.35)
  const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.45, 0.18), pineWall);
  frontLeft.position.set(-2.4, 1.68, 1.75);
  cabin.add(frontLeft);

  const frontTopDoor = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.54, 0.18), pineWall);
  frontTopDoor.position.set(-1.1, 2.63, 1.75);
  cabin.add(frontTopDoor);

  const frontMid = new THREE.Mesh(new THREE.BoxGeometry(3.7, 2.45, 0.18), pineWall);
  frontMid.position.set(1.3, 1.68, 1.75);
  cabin.add(frontMid);

  // Glowing front mullioned window
  const winGlow = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.96, 0.22), warmGlow);
  winGlow.position.set(1.35, 1.68, 1.75);
  cabin.add(winGlow);
  const winBarV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.98, 0.24), timberDark);
  winBarV.position.set(1.35, 1.68, 1.75);
  cabin.add(winBarV);
  const winBarH = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.05, 0.24), timberDark);
  winBarH.position.set(1.35, 1.68, 1.75);
  cabin.add(winBarH);

  // Hinged Panelled Timber Front Door (swings open during Chapter 2!)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.64, 0.48, 1.75);
  cabin.add(doorPivot);

  const doorPanel = new THREE.Mesh(new RoundedBoxGeometry(1.08, 1.88, 0.09, 2, 0.02), timberDark);
  doorPanel.position.set(0.54, 0.94, 0);
  doorPivot.add(doorPanel);

  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.11), warmGlow);
  doorGlass.position.set(0.54, 1.38, 0);
  doorPivot.add(doorGlass);

  const doorHandle = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), brassMat);
  doorHandle.position.set(0.94, 0.94, 0.08);
  doorPivot.add(doorHandle);

  // Side walls
  [-3.18, 3.18].forEach((sx) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.45, 3.7), pineWall);
    side.position.set(sx, 1.68, -0.05);
    cabin.add(side);
  });

  // Back wall (-Z, opening onto the cantilevered balcony & Kanchenjunga!)
  const backLeft = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.45, 0.18), pineWall);
  backLeft.position.set(-1.55, 1.68, -1.78);
  cabin.add(backLeft);

  const backHeader = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 0.18), pineWall);
  backHeader.position.set(1.55, 2.65, -1.78);
  cabin.add(backHeader);

  const backCorner = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.45, 0.18), pineWall);
  backCorner.position.set(2.98, 1.68, -1.78);
  cabin.add(backCorner);

  // Double French Glass Balcony Doors
  const balDoorL = new THREE.Group();
  balDoorL.position.set(0.18, 0.48, -1.78);
  cabin.add(balDoorL);
  const balFrameL = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.92, 0.08), timberDark);
  balFrameL.position.set(0.56, 0.96, 0);
  balDoorL.add(balFrameL);
  const balGlassL = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.68), glassMat);
  balGlassL.position.set(0.56, 0.96, 0.05);
  balDoorL.add(balGlassL);

  const balDoorR = new THREE.Group();
  balDoorR.position.set(2.68, 0.48, -1.78);
  cabin.add(balDoorR);
  const balFrameR = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.92, 0.08), timberDark);
  balFrameR.position.set(-0.56, 0.96, 0);
  balDoorR.add(balFrameR);
  const balGlassR = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.68), glassMat);
  balGlassR.position.set(-0.56, 0.96, 0.05);
  balDoorR.add(balGlassR);

  // Pitched Roof + Stone Chimney + Timber Eaves
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-3.95, 0);
  roofShape.lineTo(0, 1.62);
  roofShape.lineTo(3.95, 0);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 4.8, bevelEnabled: false });
  roofGeo.translate(0, 2.88, -2.35);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  cabin.add(roof);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.2, 0.5), stoneMat);
  chimney.position.set(2.2, 3.9, -0.5);
  cabin.add(chimney);

  // ---------------- INTERIOR 1: WARM PINE BEDROOM (Left) ----------------
  const rug = new THREE.Mesh(new RoundedBoxGeometry(2.15, 0.03, 1.65, 2, 0.01), madderFabric);
  rug.position.set(-1.55, 0.49, -0.2);
  cabin.add(rug);

  const bedFrame = new THREE.Mesh(new RoundedBoxGeometry(1.58, 0.3, 1.92, 2, 0.04), timberDark);
  bedFrame.position.set(-1.75, 0.63, -0.62);
  cabin.add(bedFrame);

  const headboard = new THREE.Mesh(new RoundedBoxGeometry(1.58, 0.76, 0.12, 2, 0.03), timberDark);
  headboard.position.set(-1.75, 0.94, -1.52);
  cabin.add(headboard);

  const mattress = new THREE.Mesh(new RoundedBoxGeometry(1.46, 0.2, 1.82, 2, 0.04), creamLinen);
  mattress.position.set(-1.75, 0.85, -0.6);
  cabin.add(mattress);

  const quilt = new THREE.Mesh(new RoundedBoxGeometry(1.48, 0.22, 1.15, 2, 0.04), madderFabric);
  quilt.position.set(-1.75, 0.87, -0.24);
  cabin.add(quilt);

  [-2.08, -1.42].forEach((px) => {
    const pillow = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.13, 0.35, 2, 0.05), creamLinen);
    pillow.position.set(px, 0.99, -1.26);
    cabin.add(pillow);
  });

  // Nightstand + Warm Bedside Lamp
  const nightstand = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.52, 0.48, 2, 0.03), pineDeck);
  nightstand.position.set(-2.75, 0.74, -1.32);
  cabin.add(nightstand);

  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.2, 16), warmGlow);
  lampShade.position.set(-2.75, 1.21, -1.32);
  cabin.add(lampShade);

  // Wardrobe
  const wardrobe = new THREE.Mesh(new RoundedBoxGeometry(0.55, 1.85, 1.15, 2, 0.03), timberDark);
  wardrobe.position.set(-2.82, 1.38, 0.65);
  cabin.add(wardrobe);

  // ---------------- INTERIOR 2: DINING HEARTH & AMENITIES (Right) ----------------
  const hearth = new THREE.Mesh(new RoundedBoxGeometry(0.58, 1.68, 1.24, 2, 0.04), stoneMat);
  hearth.position.set(2.84, 1.28, -0.25);
  cabin.add(hearth);

  const firebox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.48, 0.62), warmGlow);
  firebox.position.set(2.7, 0.78, -0.25);
  cabin.add(firebox);

  const diningTop = new THREE.Mesh(new RoundedBoxGeometry(1.48, 0.08, 0.92, 2, 0.02), pineDeck);
  diningTop.position.set(1.35, 1.14, -0.18);
  cabin.add(diningTop);

  [
    [0.75, 0.2],
    [1.95, 0.2],
    [0.75, -0.55],
    [1.95, -0.55],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.08), timberDark);
    leg.position.set(lx, 0.8, lz);
    cabin.add(leg);
  });

  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.18, 14), brassMat);
  kettle.position.set(1.35, 1.26, -0.18);
  cabin.add(kettle);

  [-0.36, 0.36].forEach((dx) => {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.03, 16), creamLinen);
    plate.position.set(1.35 + dx, 1.2, -0.18);
    cabin.add(plate);
  });

  // ---------------- CANTILEVERED WOODEN BALCONY (Facing Kanchenjunga!) ----------------
  const balconyDeck = new THREE.Mesh(new RoundedBoxGeometry(5.8, 0.14, 2.25, 2, 0.03), pineDeck);
  balconyDeck.position.set(0.65, 0.44, -2.92);
  cabin.add(balconyDeck);

  const railBack = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.07, 0.07), timberDark);
  railBack.position.set(0.65, 1.18, -4.0);
  cabin.add(railBack);

  const railLeft = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 2.25), timberDark);
  railLeft.position.set(-2.22, 1.18, -2.92);
  cabin.add(railLeft);

  const railRight = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 2.25), timberDark);
  railRight.position.set(3.52, 1.18, -2.92);
  cabin.add(railRight);

  for (let i = 0; i <= 11; i++) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 0.05), timberDark);
    post.position.set(-2.18 + i * 0.52, 0.82, -4.0);
    cabin.add(post);
  }

  // Cane Balcony Chairs + Tea Table + Planters
  [0.2, 2.25].forEach((cx) => {
    const seat = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.1, 0.52, 2, 0.03), pineWall);
    seat.position.set(cx, 0.8, -3.22);
    cabin.add(seat);

    const back = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.5, 0.08, 2, 0.03), pineWall);
    back.position.set(cx, 1.07, -2.98);
    cabin.add(back);
  });

  const teaStand = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 18), timberDark);
  teaStand.position.set(1.22, 0.88, -3.28);
  cabin.add(teaStand);

  const teaStandLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.4, 12), timberDark);
  teaStandLeg.position.set(1.22, 0.67, -3.28);
  cabin.add(teaStandLeg);

  [-0.08, 0.08].forEach((tx) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.07, 12), creamLinen);
    cup.position.set(1.22 + tx, 0.94, -3.28);
    cabin.add(cup);
  });

  [-1.75, 3.1].forEach((fx) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.22, 12), madderFabric);
    pot.position.set(fx, 0.6, -3.75);
    cabin.add(pot);

    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), mossFabric);
    bush.position.set(fx, 0.8, -3.75);
    cabin.add(bush);
  });

  const deckLantern = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), warmGlow);
  deckLantern.position.set(3.32, 1.34, -3.84);
  cabin.add(deckLantern);

  // Warm Interior & Balcony Lights
  const bedLight = new THREE.PointLight(0xffcb7a, 3.4, 7.5);
  bedLight.position.set(-1.7, 2.1, -0.4);
  cabin.add(bedLight);

  const diningLight = new THREE.PointLight(0xffb860, 3.5, 7.5);
  diningLight.position.set(1.5, 2.1, -0.3);
  cabin.add(diningLight);

  const deckLight = new THREE.PointLight(0xffce80, 2.9, 7);
  deckLight.position.set(1.2, 1.85, -3.1);
  cabin.add(deckLight);

  return { cabin, doorPivot, balDoorL, balDoorR };
}

function buildDoubleCurtains(scene) {
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe7b45a, roughness: 0.4, metalness: 0.35 });
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 19, 16), goldMat);
  rail.rotation.z = Math.PI / 2;
  rail.position.set(0, 3.9, 5.4);
  scene.add(rail);

  const tex = makeVelvetCurtainTexture();
  const curtainMat = new THREE.MeshStandardMaterial({
    map: tex,
    bumpMap: tex,
    bumpScale: 0.02,
    roughness: 0.92,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  function makeHalf(sideSign) {
    const geo = new THREE.PlaneGeometry(8.2, 8.4, 48, 20);
    const pos = geo.attributes.position;
    const baseX = new Float32Array(pos.count);
    const baseY = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      baseX[i] = pos.getX(i);
      baseY[i] = pos.getY(i);
    }
    const mesh = new THREE.Mesh(geo, curtainMat);
    mesh.position.set(sideSign * 3.85, -0.1, 5.35);
    scene.add(mesh);
    return { mesh, geo, pos, baseX, baseY, sideSign };
  }

  const left = makeHalf(-1);
  const right = makeHalf(1);

  function update(openAmt, time) {
    [left, right].forEach((panel) => {
      const { mesh, geo, pos, baseX, baseY, sideSign } = panel;
      mesh.position.x = sideSign * (3.65 + openAmt * 6.4);
      mesh.position.z = 5.35 + openAmt * 1.1;

      const pleatAmp = 0.25 + openAmt * 0.22;
      for (let i = 0; i < pos.count; i++) {
        const u = (baseX[i] + 4.1) / 8.2;
        const yNorm = (4.2 - baseY[i]) / 8.4;
        const compress = 1 - openAmt * 0.42;
        const x = baseX[i] * compress;
        const sway = Math.sin(time * 1.1 + u * 4.5 + sideSign) * 0.035 * yNorm;
        const z = Math.sin(u * Math.PI * 11) * pleatAmp * (0.35 + 0.65 * yNorm) + sway;
        pos.setXYZ(i, x, baseY[i], z);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    });
  }

  return { update };
}

function initStage3D() {
  const canvas = document.getElementById('gl');
  const theatre = document.getElementById('hero');
  const heroCopy = document.getElementById('heroCopy');
  const veil = document.querySelector('.veil');
  const chapCard = document.getElementById('chapCard');
  const scrollCue = document.getElementById('scrollCue');
  const capKicker = document.getElementById('capKicker');
  const capTitle = document.getElementById('capTitle');
  const capBody = document.getElementById('capBody');
  const capPills = document.getElementById('capPills');
  const chapBtns = Array.from(document.querySelectorAll('#chapNav button'));

  if (!canvas || !theatre) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 120);
  camera.position.set(0, 1.0, 11.2);

  const hemi = new THREE.HemisphereLight(0xffe9c8, 0x304528, 0.96);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffe2b5, 1.4);
  sun.position.set(12, 15, 7);
  scene.add(sun);

  const mistLayers = buildRealMountainBackdrop(scene);
  const homestay = buildDetailedHomestay(scene);
  const curtains = buildDoubleCurtains(scene);

  // Homestay origin is (2.3, -0.95, -0.4); front door at world x ≈ 1.2, z ≈ 1.35
  const keyframes = [
    { p: 0.0, px: -0.2, py: 1.05, pz: 11.2, lx: 0.3, ly: 0.95, lz: -16.0, door: 0, balDoor: 0 },
    { p: 0.2, px: 0.0, py: 0.95, pz: 9.9, lx: 0.7, ly: 0.85, lz: -18.0, door: 0.15, balDoor: 0 },
    { p: 0.36, px: 1.2, py: 0.55, pz: 3.1, lx: 0.85, ly: 0.38, lz: -1.6, door: 1.0, balDoor: 0.1 },
    { p: 0.48, px: 0.95, py: 0.52, pz: 0.45, lx: 0.45, ly: 0.22, lz: -1.4, door: 1.0, balDoor: 0.25 },
    { p: 0.64, px: 2.75, py: 0.58, pz: 0.3, lx: 3.45, ly: 0.32, lz: -1.0, door: 0.9, balDoor: 0.78 },
    { p: 0.82, px: 3.15, py: 0.82, pz: -1.45, lx: 3.45, ly: 0.25, lz: -5.2, door: 0.6, balDoor: 1.0 },
    { p: 1.0, px: 3.45, py: 0.88, pz: -4.15, lx: 2.2, ly: 1.55, lz: -28.0, door: 0.4, balDoor: 1.0 },
  ];

  let activeChap = -1;
  let scrollProgress = reduced ? 0.22 : 0;

  function setChapterUI(idx) {
    if (idx === activeChap) return;
    activeChap = idx;
    const ch = CHAPTERS[idx];
    capKicker.textContent = ch.kicker;
    capTitle.textContent = ch.title;
    capBody.textContent = ch.body;
    capPills.innerHTML = ch.pills.map((p) => `<li>${p}</li>`).join('');
    chapBtns.forEach((btn, i) => btn.classList.toggle('is-active', i === idx));
  }

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  window.addEventListener('resize', resize);
  resize();
  setChapterUI(0);

  if (!reduced && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.create({
      trigger: theatre,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate(self) {
        scrollProgress = self.progress;
      },
    });
  }

  chapBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.chap);
      if (reduced) {
        setChapterUI(idx);
        return;
      }
      const maxScroll = theatre.offsetHeight - window.innerHeight;
      const stops = [0.2, 0.45, 0.64, 0.82, 0.98];
      window.scrollTo({
        top: theatre.offsetTop + maxScroll * stops[idx],
        behavior: 'smooth',
      });
    });
  });

  function sampleKeyframes(p) {
    for (let i = 0; i < keyframes.length - 1; i++) {
      const a = keyframes[i];
      const b = keyframes[i + 1];
      if (p >= a.p && p <= b.p) {
        const t = THREE.MathUtils.smoothstep((p - a.p) / (b.p - a.p), 0, 1);
        return {
          px: THREE.MathUtils.lerp(a.px, b.px, t),
          py: THREE.MathUtils.lerp(a.py, b.py, t),
          pz: THREE.MathUtils.lerp(a.pz, b.pz, t),
          lx: THREE.MathUtils.lerp(a.lx, b.lx, t),
          ly: THREE.MathUtils.lerp(a.ly, b.ly, t),
          lz: THREE.MathUtils.lerp(a.lz, b.lz, t),
          door: THREE.MathUtils.lerp(a.door, b.door, t),
          balDoor: THREE.MathUtils.lerp(a.balDoor, b.balDoor, t),
        };
      }
    }
    return keyframes[keyframes.length - 1];
  }

  const lookTarget = new THREE.Vector3();
  const clock = new THREE.Clock();

  function tick() {
    requestAnimationFrame(tick);
    const t = clock.getElapsedTime();
    const p = scrollProgress;

    // Part curtains to frame the mountain & homestay at Chapter 1, then clear fully when flying inside
    const curtainOpen = reduced
      ? 0.72
      : p < 0.22
        ? THREE.MathUtils.clamp((p - 0.02) / 0.18, 0.12, 0.72)
        : THREE.MathUtils.clamp(0.72 + ((p - 0.22) / 0.12) * 0.42, 0.72, 1.15);

    if (!reduced) {
      const heroVisible = p < 0.08;
      heroCopy.classList.toggle('is-hidden', !heroVisible);
      scrollCue.classList.toggle('is-hidden', p > 0.04);
      chapCard.classList.toggle('is-visible', p >= 0.09);
      if (veil) veil.style.opacity = heroVisible ? '1' : '0.12';
    }

    let chapIdx = 0;
    if (p >= 0.86) chapIdx = 4;
    else if (p >= 0.68) chapIdx = 3;
    else if (p >= 0.52) chapIdx = 2;
    else if (p >= 0.30) chapIdx = 1;
    else chapIdx = 0;
    setChapterUI(chapIdx);

    const k = sampleKeyframes(p);
    camera.position.x += (k.px - camera.position.x) * 0.09;
    camera.position.y += (k.py - camera.position.y) * 0.09;
    camera.position.z += (k.pz - camera.position.z) * 0.09;

    lookTarget.x += (k.lx - lookTarget.x) * 0.09;
    lookTarget.y += (k.ly - lookTarget.y) * 0.09;
    lookTarget.z += (k.lz - lookTarget.z) * 0.09;
    camera.lookAt(lookTarget);

    homestay.doorPivot.rotation.y = -k.door * 1.85;
    homestay.balDoorL.rotation.y = k.balDoor * 1.45;
    homestay.balDoorR.rotation.y = -k.balDoor * 1.45;

    mistLayers.forEach((m, i) => {
      m.mesh.position.x = m.baseX + Math.sin(t * 0.14 + i * 1.7) * 1.1;
    });

    curtains.update(curtainOpen, t);
    renderer.render(scene, camera);
  }

  tick();
}

/* --------------------------------------------------------------------------
 * 5. Interactive Tariff Calculator & Direct WhatsApp Message Builder
 * ------------------------------------------------------------------------*/
function initCalculator() {
  const outHouse = document.getElementById('outHouse');
  const outRoom = document.getElementById('outRoom');
  const outSize = document.getElementById('outSize');
  const outNightly = document.getElementById('outNightly');
  const outGuestsText = document.getElementById('outGuestsText');
  const outRoomPart = document.getElementById('outRoomPart');
  const outMealLabel = document.getElementById('outMealLabel');
  const outMealPart = document.getElementById('outMealPart');
  const outTotalLabel = document.getElementById('outTotalLabel');
  const outTotal = document.getElementById('outTotal');
  const ringLabel = document.getElementById('ringLabel');
  const seasonSvg = document.getElementById('seasonSvg');
  const calcWaBtn = document.getElementById('calcWaBtn');

  const spRoom = document.getElementById('spRoom');
  const spMeals = document.getElementById('spMeals');
  const spTea = document.getElementById('spTea');
  const spNet = document.getElementById('spNet');

  function drawSeasons() {
    if (!seasonSvg) return;
    seasonSvg.innerHTML = `
      <line x1="20" y1="8" x2="20" y2="82" stroke="#C4B091" stroke-dasharray="3 4"/>
      <line x1="240" y1="8" x2="240" y2="82" stroke="#C4B091" stroke-dasharray="3 4"/>
      <line x1="510" y1="8" x2="510" y2="82" stroke="#C4B091" stroke-dasharray="3 4"/>
      <line x1="760" y1="8" x2="760" y2="82" stroke="#C4B091" stroke-dasharray="3 4"/>

      <rect x="28" y="14" width="845" height="24" rx="12" fill="#56633D"/>
      <text x="46" y="30" fill="#FFF4EA" font-family="Onest, sans-serif" font-size="13" font-weight="500">All-year mountain stays · Best Kanchenjunga clarity Oct–Dec &amp; Mar–May</text>

      <rect x="35" y="50" width="185" height="16" rx="8" fill="#E7B45A"/>
      <text x="35" y="86" fill="#4A3A2E" font-family="Onest, sans-serif" font-size="13">Spring Blooms (Mar–May)</text>

      <rect x="255" y="50" width="225" height="16" rx="8" fill="#7EA1A8"/>
      <text x="255" y="86" fill="#4A3A2E" font-family="Onest, sans-serif" font-size="13">Misty Monsoon (Jun–Sep)</text>

      <rect x="520" y="50" width="225" height="16" rx="8" fill="#9C3A24"/>
      <text x="520" y="86" fill="#4A3A2E" font-family="Onest, sans-serif" font-size="13">Clear Peaks &amp; Oranges (Oct–Dec)</text>

      <rect x="770" y="50" width="110" height="16" rx="8" fill="#56633D"/>
      <text x="770" y="86" fill="#4A3A2E" font-family="Onest, sans-serif" font-size="13">Crisp Winter</text>
    `;
  }

  function getSelected() {
    const houseKey = document.querySelector('input[name="house"]:checked')?.value || 'sittong';
    const roomKey = document.querySelector('input[name="room"]:checked')?.value || 'balcony';
    const nights = Number(document.querySelector('input[name="nights"]:checked')?.value || 2);
    const meals = document.querySelector('input[name="meals"]:checked')?.value || 'tea';
    const guests = Number(document.querySelector('input[name="guests"]:checked')?.value || 2);
    return { houseKey, roomKey, nights, meals, guests };
  }

  function roomRate(houseKey, roomKey) {
    return ROOMS[roomKey].base + COTTAGES[houseKey].delta;
  }

  function update() {
    const { houseKey, roomKey, nights, meals, guests } = getSelected();
    const cottage = COTTAGES[houseKey];
    const room = ROOMS[roomKey];

    const baseNight = roomRate(houseKey, roomKey);
    const extraGuestFee = roomKey !== 'cottage' && guests > 2 ? (guests - 2) * 500 : 0;
    const mealNight = meals === 'full' ? guests * 650 : 0;
    const weeklyDiscount = nights >= 7 ? 0.9 : 1;

    const nightlyBeforeDiscount = baseNight + extraGuestFee + mealNight;
    const nightly = Math.round(nightlyBeforeDiscount * weeklyDiscount);
    const total = nightly * nights;

    const roomPart = Math.max(0, nightly - mealNight - 450);

    Object.keys(ROOMS).forEach((rk) => {
      const priceEl = document.querySelector(`[data-room-price="${rk}"]`);
      const availEl = document.querySelector(`[data-room-avail="${rk}"]`);
      if (priceEl) priceEl.textContent = `${inr(roomRate(houseKey, rk))}/night`;
      if (availEl) availEl.textContent = cottage.avail[rk];
    });

    outHouse.textContent = `${cottage.name} · ${cottage.elevation}`;
    outRoom.textContent = room.name;
    outSize.textContent = room.size;
    outNightly.textContent = inr(nightly);
    outGuestsText.textContent = `${guests} ${guests === 1 ? 'guest' : 'guests'}`;
    outRoomPart.textContent = inr(roomPart);
    outMealLabel.textContent = meals === 'full' ? 'Breakfast + Dinner' : 'Morning tea only';
    outMealPart.textContent = inr(mealNight);

    spRoom.style.flexGrow = String(roomPart);
    spMeals.style.flexGrow = String(Math.max(50, mealNight));
    spTea.style.flexGrow = '150';
    spNet.style.flexGrow = '300';

    outTotalLabel.textContent = `${nights} nights in total${nights >= 7 ? ' (10% off)' : ''}`;
    outTotal.textContent = inr(total);
    ringLabel.textContent = cottage.elevNote;

    if (calcWaBtn) {
      const mealDesc = meals === 'full' ? 'Full Board (Breakfast + Dinner)' : 'Bed & Morning Tea';
      const msg =
        `Hi Tessimo Homes, I would like to book:\n` +
        `• Homestay: ${cottage.name}\n` +
        `• Room: ${room.name}\n` +
        `• Duration: ${nights} nights for ${guests} ${guests === 1 ? 'guest' : 'guests'}\n` +
        `• Meals: ${mealDesc}\n` +
        `• Estimated Total: ${inr(total)}\n` +
        `Please share availability and check-in details.`;
      calcWaBtn.href = waUrl(msg);
    }
  }

  document.querySelectorAll('input[name="house"], input[name="room"], input[name="nights"], input[name="meals"], input[name="guests"]').forEach((el) => {
    el.addEventListener('change', update);
  });

  document.querySelectorAll('a[data-house]').forEach((link) => {
    link.addEventListener('click', () => {
      const radio = document.querySelector(`input[name="house"][value="${link.dataset.house}"]`);
      if (radio) {
        radio.checked = true;
        update();
      }
    });
  });

  drawSeasons();
  update();
  return { getSelected, roomRate };
}

/* --------------------------------------------------------------------------
 * 6. Interactive Onsite Booking Demo Modal
 * ------------------------------------------------------------------------*/
function computeStayTotal(houseKey, roomKey, nights, meals, guests) {
  const baseNight = ROOMS[roomKey].base + COTTAGES[houseKey].delta;
  const extraGuestFee = roomKey !== 'cottage' && guests > 2 ? (guests - 2) * 500 : 0;
  const mealNight = meals === 'full' ? guests * 650 : 0;
  const discount = nights >= 7 ? 0.9 : 1;
  const nightly = Math.round((baseNight + extraGuestFee + mealNight) * discount);
  return { nightly, total: nightly * nights };
}

function initBookingDemo(calc) {
  const dialog = document.getElementById('bookDialog');
  if (!dialog) return;

  const closeBtn = document.getElementById('closeDialog');
  const doneClose = document.getElementById('doneClose');
  const formWrap = document.getElementById('bookFormWrap');
  const doneWrap = document.getElementById('bookDone');
  const form = document.getElementById('bookForm');

  const fName = document.getElementById('fName');
  const fPhone = document.getElementById('fPhone');
  const fEmail = document.getElementById('fEmail');
  const fHouse = document.getElementById('fHouse');
  const fRoom = document.getElementById('fRoom');
  const fCheckin = document.getElementById('fCheckin');
  const fNights = document.getElementById('fNights');
  const fGuests = document.getElementById('fGuests');
  const fMeals = document.getElementById('fMeals');
  const fCab = document.getElementById('fCab');
  const fAgree = document.getElementById('fAgree');

  const mTotal = document.getElementById('mTotal');
  const mHold = document.getElementById('mHold');

  const errName = document.getElementById('errName');
  const errPhone = document.getElementById('errPhone');
  const errEmail = document.getElementById('errEmail');
  const errDate = document.getElementById('errDate');
  const errAgree = document.getElementById('errAgree');

  const doneSummary = document.getElementById('doneSummary');
  const doneCode = document.getElementById('doneCode');
  const doneWaLink = document.getElementById('doneWaLink');

  function updateModalQuote() {
    const { total } = computeStayTotal(
      fHouse.value,
      fRoom.value,
      Number(fNights.value),
      fMeals.value,
      Number(fGuests.value)
    );
    mTotal.textContent = inr(total);
    mHold.textContent = inr(Math.round(total * 0.25));
  }

  function clearErrors() {
    [
      [fName, errName],
      [fPhone, errPhone],
      [fEmail, errEmail],
      [fCheckin, errDate],
      [fAgree, errAgree],
    ].forEach(([el, err]) => {
      el.removeAttribute('aria-invalid');
      err.textContent = '';
    });
  }

  function openDemo(preset = {}) {
    clearErrors();
    formWrap.hidden = false;
    doneWrap.hidden = true;

    const current = calc.getSelected();
    fHouse.value = preset.houseKey || current.houseKey || 'sittong';
    fRoom.value = preset.roomKey || current.roomKey || 'balcony';
    fNights.value = String(preset.nights || current.nights || 2);
    fGuests.value = String(preset.guests || current.guests || 2);
    fMeals.value = preset.meals || current.meals || 'tea';

    if (!fCheckin.value) {
      fCheckin.value = '2026-12-26';
    }

    updateModalQuote();
    dialog.showModal();
    fName.focus();
  }

  document.querySelectorAll('.open-demo').forEach((btn) => {
    btn.addEventListener('click', () => openDemo());
  });

  document.querySelectorAll('.open-demo-room').forEach((btn) => {
    btn.addEventListener('click', () => openDemo({ roomKey: btn.dataset.room }));
  });

  const calcDemoBtn = document.getElementById('calcDemoBtn');
  if (calcDemoBtn) {
    calcDemoBtn.addEventListener('click', () => openDemo(calc.getSelected()));
  }

  [fHouse, fRoom, fNights, fGuests, fMeals].forEach((el) => {
    el.addEventListener('change', updateModalQuote);
  });

  closeBtn.addEventListener('click', () => dialog.close());
  doneClose.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();
    let ok = true;

    if (!fName.value.trim()) {
      fName.setAttribute('aria-invalid', 'true');
      errName.textContent = 'Please enter your name.';
      ok = false;
    }

    const digits = fPhone.value.replace(/\D/g, '');
    if (digits.length < 10) {
      fPhone.setAttribute('aria-invalid', 'true');
      errPhone.textContent = 'Enter a valid 10-digit mobile number.';
      ok = false;
    }

    const emailVal = fEmail.value.trim();
    if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      fEmail.setAttribute('aria-invalid', 'true');
      errEmail.textContent = 'Please enter a valid email address.';
      ok = false;
    }

    if (!fCheckin.value) {
      fCheckin.setAttribute('aria-invalid', 'true');
      errDate.textContent = 'Select a check-in date.';
      ok = false;
    }

    if (!fAgree.checked) {
      fAgree.setAttribute('aria-invalid', 'true');
      errAgree.textContent = 'Please acknowledge the demo notice.';
      ok = false;
    }

    if (!ok) return;

    const nights = Number(fNights.value);
    const guests = Number(fGuests.value);
    const cottageName = COTTAGES[fHouse.value]?.name || 'Sittong Valley Homestay';
    const roomName = ROOMS[fRoom.value]?.name || 'Kanchenjunga Balcony';
    const mealLabel = fMeals.value === 'full' ? 'Full Board (Breakfast + Dinner)' : 'Bed & Morning Tea';
    const { total } = computeStayTotal(fHouse.value, fRoom.value, nights, fMeals.value, guests);
    const hold = Math.round(total * 0.25);

    const checkinDate = new Date(`${fCheckin.value}T00:00:00`);
    const checkoutDate = new Date(checkinDate);
    checkoutDate.setDate(checkinDate.getDate() + nights);
    const checkoutStr = checkoutDate.toISOString().slice(0, 10);

    const mmdd = fCheckin.value.slice(5).replace('-', '');
    const suffix = String(Math.floor(1000 + Math.random() * 9000));
    const ref = `TH-${mmdd}-${suffix}`;

    doneSummary.textContent =
      `${fName.value.trim()} (${guests} ${guests === 1 ? 'guest' : 'guests'}) — ${roomName} at ${cottageName} from ${fCheckin.value} to ${checkoutStr} (${nights} nights, ${mealLabel}, ${fCab.value}). Estimated total ${inr(total)} (demo 25% hold ${inr(hold)}).`;
    doneCode.textContent = ref;

    doneWaLink.href = waUrl(
      `Hi Tessimo Homes, I just completed an onsite booking demo (${ref}):\n` +
        `• Guest: ${fName.value.trim()} (${fPhone.value.trim()})\n` +
        `• Homestay: ${cottageName}\n` +
        `• Room: ${roomName}\n` +
        `• Dates: ${fCheckin.value} to ${checkoutStr} (${nights} nights, ${guests} guests)\n` +
        `• Meals: ${mealLabel}\n` +
        `• Transfer: ${fCab.value}\n` +
        `• Estimated Total: ${inr(total)}`
    );

    formWrap.hidden = true;
    doneWrap.hidden = false;
  });
}

initHeader();
initReveals();
initStage3D();
const calc = initCalculator();
initBookingDemo(calc);
