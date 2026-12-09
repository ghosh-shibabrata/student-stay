import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const CHAPTERS = [
  {
    kicker: 'Chapter 1 of 5',
    title: 'Ten rooms, one table',
    body: 'Gulmohar House is a restored bungalow off 80 Feet Road in Koramangala, rebuilt inside as ten rooms around one kitchen. A resident house manager, a shaded cycle stand, five minutes on foot to campus.',
    pills: ['10 rooms', '2 floors and a terrace', 'Built 1998, relined 2024'],
  },
  {
    kicker: 'Chapter 2 of 5',
    title: 'Your room',
    body: 'Thirteen square metres with a 140 cm teakwood desk under the window, acoustic felt on the party wall and heavy handloom curtains you can pull right across. The door closes on a soft seal.',
    pills: ['13 m²', '27 dB from next door', 'Blackout handloom'],
  },
  {
    kicker: 'Chapter 3 of 5',
    title: 'The table',
    body: 'Twelve seats, two induction hubs, a shared pantry and a fridge shelf each. Once a month we pay for Sunday house dinner, and the house decides its own rules over it.',
    pills: ['Seats 12', '1 kitchen per 5', 'Dinner on us monthly'],
  },
  {
    kicker: 'Chapter 4 of 5',
    title: 'The quiet room',
    body: 'No speakers and no calls. A reading room with a deep sofa, a desk lamp each and 300 books left behind by seniors before you.',
    pills: ['300 books', 'No calls', 'Open all night'],
  },
  {
    kicker: 'Chapter 5 of 5',
    title: 'Lights low',
    body: 'Quiet hours from 23:00 to 07:00, cork under every floor, felt behind every bed. Ten people, one house, and you can still hear the Bengaluru monsoon rain.',
    pills: ['Quiet 23:00 to 07:00', 'Cork floors', 'Felt walls'],
  },
];

const HOUSES = {
  amaltas: {
    name: 'Amaltas House',
    shortAddr: '14 5th Cross, Koramangala 4th Block',
    rooms: 8,
    delta: 800,
    avail: { snug: '1 free', standard: '2 free', window: 'Waiting list' },
    ringNote: '8 rooms around one dining table, Koramangala 4th Block.',
  },
  gulmohar: {
    name: 'Gulmohar House',
    shortAddr: '22 1st Main, Koramangala 6th Block',
    rooms: 10,
    delta: 0,
    avail: { snug: '2 free', standard: '3 free', window: '1 free' },
    ringNote: '10 rooms around one dining table, Koramangala 6th Block.',
  },
  banyan: {
    name: 'Banyan House',
    shortAddr: '8 12th Main, Indiranagar HAL 2nd Stage',
    rooms: 12,
    delta: -500,
    avail: { snug: '3 free', standard: '4 free', window: '1 free' },
    ringNote: '12 rooms around one dining table, Indiranagar.',
  },
  ashoka: {
    name: 'Ashoka House',
    shortAddr: '41 Bannerghatta Road, Bilekahalli',
    rooms: 10,
    delta: 0,
    avail: { snug: 'Waiting list', standard: '2 free', window: '2 free' },
    ringNote: '10 rooms around one dining table, near IIM-B.',
  },
};

const ROOMS = {
  snug: { name: 'The Snug', size: '11 m²', base: 12000 },
  standard: { name: 'The Standard', size: '13 m²', base: 14000 },
  window: { name: 'The Window', size: '15 m²', base: 16500 },
};

const BILLS_MONTHLY = 2600;
const BOOKING_HOLD = 5000;

const inrFormat = new Intl.NumberFormat('en-IN');
function inr(amount) {
  return `₹${inrFormat.format(Math.round(amount))}`;
}

/* --------------------------------------------------------------------------
 * 1. Sticky Header
 * ------------------------------------------------------------------------*/
function initHeader() {
  const header = document.getElementById('top');
  const hero = document.getElementById('hero');
  if (!header || !hero) return;

  const update = () => {
    const rect = hero.getBoundingClientRect();
    header.classList.toggle('light', rect.bottom <= 90);
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
}

/* --------------------------------------------------------------------------
 * 2. Scroll Reveals & Acoustic Bar Animation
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
        if (entry.target.id === 'soundCard' && bars) {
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
 * 3. Three.js 3D Dollhouse & Madder Wool Curtain
 * ------------------------------------------------------------------------*/
function makeWeaveTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#6E2A1C';
  ctx.fillRect(0, 0, c.width, c.height);

  for (let y = 0; y < c.height; y += 6) {
    for (let x = 0; x < c.width; x += 6) {
      const alt = ((x + y) / 6) % 2 === 0;
      ctx.fillStyle = alt ? 'rgba(58, 20, 13, 0.42)' : 'rgba(156, 58, 36, 0.25)';
      ctx.fillRect(x, y, 4, 4);
    }
  }

  // Gold woven hem bands near the bottom
  ctx.fillStyle = '#E7B45A';
  ctx.fillRect(0, 446, c.width, 12);
  ctx.fillRect(0, 470, c.width, 6);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildHouseScene(scene) {
  const house = new THREE.Group();
  scene.add(house);

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3622, roughness: 0.72 });
  const teakMat = new THREE.MeshStandardMaterial({ color: 0x8d5832, roughness: 0.58 });
  const plasterMat = new THREE.MeshStandardMaterial({ color: 0xf4eadc, roughness: 0.85 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0xb78458, roughness: 0.65 });
  const madderMat = new THREE.MeshStandardMaterial({ color: 0x9c3a24, roughness: 0.82 });
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x56633d, roughness: 0.84 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe7b45a, roughness: 0.45 });
  const nightWindowMat = new THREE.MeshStandardMaterial({
    color: 0x1e2b45,
    emissive: 0x16223a,
    emissiveIntensity: 0.5,
    roughness: 0.35,
  });
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff1d6,
    emissive: 0xf5be62,
    emissiveIntensity: 1.5,
    roughness: 0.4,
  });

  // Plinth base
  const plinth = new THREE.Mesh(new RoundedBoxGeometry(9.6, 0.36, 3.6, 3, 0.06), woodMat);
  plinth.position.set(0, -2.5, 0);
  house.add(plinth);

  // Back wall
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 4.7, 0.18), plasterMat);
  backWall.position.set(0, 0.05, -1.45);
  house.add(backWall);

  // Outer left / right walls
  [-4.55, 4.55].forEach((x) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4.7, 3.1), woodMat);
    side.position.set(x, 0.05, 0);
    house.add(side);
  });

  // Ground floor + first floor slab
  const groundFloor = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.14, 3.0), floorMat);
  groundFloor.position.set(0, -2.25, 0);
  house.add(groundFloor);

  const midFloor = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.18, 3.05), woodMat);
  midFloor.position.set(0, 0.05, 0);
  house.add(midFloor);

  // Ceiling slab
  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.18, 3.3), woodMat);
  topSlab.position.set(0, 2.38, 0);
  house.add(topSlab);

  // Gable roof + round attic/terrace window
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-4.85, 0);
  roofShape.lineTo(0, 1.85);
  roofShape.lineTo(4.85, 0);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 3.35,
    bevelEnabled: false,
  });
  roofGeo.translate(0, 2.45, -1.68);
  const roof = new THREE.Mesh(roofGeo, new THREE.MeshStandardMaterial({ color: 0x4f1f14, roughness: 0.78 }));
  house.add(roof);

  const oculusRim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.06, 12, 32), woodMat);
  oculusRim.position.set(0, 3.25, 1.69);
  house.add(oculusRim);

  const oculusGlass = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), lampGlowMat);
  oculusGlass.position.set(0, 3.25, 1.68);
  house.add(oculusGlass);

  // Chimney
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.9, 0.48), madderMat);
  chimney.position.set(2.35, 3.7, -0.4);
  house.add(chimney);

  // Party walls (38mm felt aesthetic)
  const upperParty = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.15, 2.95), plasterMat);
  upperParty.position.set(0.35, 1.2, 0);
  house.add(upperParty);

  const lowerParty = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.15, 2.95), plasterMat);
  lowerParty.position.set(-0.35, -1.1, 0);
  house.add(lowerParty);

  // Helper to build an upper bedroom
  function addBedroom(centerX, accentMat) {
    const g = new THREE.Group();
    g.position.set(centerX, 0.14, 0);

    // Bed
    const frame = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.28, 1.25, 2, 0.04), teakMat);
    frame.position.set(-0.72, 0.14, -0.35);
    g.add(frame);

    const mattress = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.18, 1.15, 2, 0.04), plasterMat);
    mattress.position.set(-0.72, 0.34, -0.35);
    g.add(mattress);

    const blanket = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.2, 1.17, 2, 0.04), accentMat);
    blanket.position.set(-0.96, 0.35, -0.35);
    g.add(blanket);

    // Desk + chair + lamp
    const deskTop = new THREE.Mesh(new RoundedBoxGeometry(1.15, 0.08, 0.65, 2, 0.02), teakMat);
    deskTop.position.set(0.82, 0.68, -0.82);
    g.add(deskTop);

    [-0.5, 0.5].forEach((dx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.66, 0.56), teakMat);
      leg.position.set(0.82 + dx, 0.33, -0.82);
      g.add(leg);
    });

    const chair = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.52, 0.42, 2, 0.04), mossMat);
    chair.position.set(0.82, 0.36, -0.32);
    g.add(chair);

    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.36, 8), goldMat);
    lampStem.position.set(1.18, 0.88, -0.92);
    g.add(lampStem);

    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.18, 16), lampGlowMat);
    lampShade.position.set(1.18, 1.06, -0.92);
    g.add(lampShade);

    // Window & handloom curtain
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.96, 0.08), woodMat);
    winFrame.position.set(0.75, 1.32, -1.32);
    g.add(winFrame);

    const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.82), nightWindowMat);
    winGlass.position.set(0.75, 1.32, -1.27);
    g.add(winGlass);

    const curtainPanel = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.48, 0.06), accentMat);
    curtainPanel.position.set(-0.48, 1.18, -1.3);
    g.add(curtainPanel);

    house.add(g);
  }

  addBedroom(-2.0, goldMat);
  addBedroom(2.35, madderMat);

  // Lower left: Quiet reading room
  const quiet = new THREE.Group();
  quiet.position.set(-2.45, -2.18, 0);

  const rug = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.03, 28), goldMat);
  rug.position.set(0.25, 0.02, 0.35);
  quiet.add(rug);

  const sofaBase = new THREE.Mesh(new RoundedBoxGeometry(1.75, 0.44, 0.82, 3, 0.08), mossMat);
  sofaBase.position.set(0.25, 0.24, -0.58);
  quiet.add(sofaBase);

  const sofaBack = new THREE.Mesh(new RoundedBoxGeometry(1.75, 0.56, 0.24, 3, 0.06), mossMat);
  sofaBack.position.set(0.25, 0.55, -0.88);
  quiet.add(sofaBack);

  const cushion = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.3, 0.16, 2, 0.05), madderMat);
  cushion.position.set(0.32, 0.54, -0.68);
  quiet.add(cushion);

  const floorLampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 1.52, 8), goldMat);
  floorLampPole.position.set(1.38, 0.76, -0.78);
  quiet.add(floorLampPole);

  const floorLampShade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.28, 18), lampGlowMat);
  floorLampShade.position.set(1.38, 1.54, -0.78);
  quiet.add(floorLampShade);

  // Bookshelf
  const shelfCase = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.68, 0.38), woodMat);
  shelfCase.position.set(-1.15, 0.84, -0.98);
  quiet.add(shelfCase);

  const bookColors = [0x9c3a24, 0xe7b45a, 0x56633d, 0xf2e5e0, 0xb5472d];
  for (let i = 0; i < 6; i++) {
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.34, 0.24),
      new THREE.MeshStandardMaterial({ color: bookColors[i % bookColors.length], roughness: 0.7 })
    );
    book.position.set(-1.42 + i * 0.1, 1.04, -0.82);
    quiet.add(book);
  }

  const quietWin = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.88), nightWindowMat);
  quietWin.position.set(0.22, 1.32, -1.32);
  quiet.add(quietWin);
  house.add(quiet);

  // Lower right: Shared kitchen & dining table
  const kitchen = new THREE.Group();
  kitchen.position.set(2.05, -2.18, 0);

  // Olive wainscot dado
  const dado = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.82, 0.08), mossMat);
  dado.position.set(0.05, 0.41, -1.31);
  kitchen.add(dado);

  // Long teak dining table
  const tableTop = new THREE.Mesh(new RoundedBoxGeometry(2.65, 0.1, 1.05, 2, 0.03), teakMat);
  tableTop.position.set(0, 0.68, 0.15);
  kitchen.add(tableTop);

  [-1.12, 1.12].forEach((tx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.66, 0.85), teakMat);
    leg.position.set(tx, 0.34, 0.15);
    kitchen.add(leg);
  });

  // Bench + plates
  const bench = new THREE.Mesh(new RoundedBoxGeometry(2.35, 0.08, 0.32, 2, 0.02), teakMat);
  bench.position.set(0, 0.42, 0.84);
  kitchen.add(bench);

  [-0.75, 0, 0.75].forEach((px) => {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.03, 16), plasterMat);
    plate.position.set(px, 0.74, 0.2);
    kitchen.add(plate);
  });

  // Two pendant lamps
  [-0.68, 0.68].forEach((lx) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.78, 6), woodMat);
    cord.position.set(lx, 1.82, 0.15);
    kitchen.add(cord);

    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.18, 16), madderMat);
    shade.position.set(lx, 1.44, 0.15);
    kitchen.add(shade);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), lampGlowMat);
    bulb.position.set(lx, 1.38, 0.15);
    kitchen.add(bulb);
  });

  // Wall shelf with jars
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.06, 0.28), teakMat);
  shelf.position.set(0, 1.54, -1.2);
  kitchen.add(shelf);

  [-1.0, -0.45, 0.25, 0.9].forEach((jx, idx) => {
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.22, 12),
      idx % 2 === 0 ? goldMat : madderMat
    );
    jar.position.set(jx, 1.68, -1.2);
    kitchen.add(jar);
  });

  house.add(kitchen);

  // Warm interior lights
  const amb = new THREE.AmbientLight(0xffeed8, 0.58);
  scene.add(amb);

  const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.05);
  keyLight.position.set(4, 6, 8);
  scene.add(keyLight);

  const upLight1 = new THREE.PointLight(0xffc978, 3.2, 6);
  upLight1.position.set(-2.0, 1.6, 0.2);
  house.add(upLight1);

  const upLight2 = new THREE.PointLight(0xffc978, 3.2, 6);
  upLight2.position.set(2.35, 1.6, 0.2);
  house.add(upLight2);

  const downLight1 = new THREE.PointLight(0xffc46b, 2.8, 6);
  downLight1.position.set(-2.1, -0.85, 0.2);
  house.add(downLight1);

  const downLight2 = new THREE.PointLight(0xffc46b, 3.4, 6);
  downLight2.position.set(2.05, -0.75, 0.35);
  house.add(downLight2);

  // Brass rail + Madder wool curtain
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 13.4, 16), goldMat);
  rail.rotation.z = Math.PI / 2;
  rail.position.set(0, 3.55, 2.8);
  scene.add(rail);

  const curtainGeo = new THREE.PlaneGeometry(13.2, 7.3, 64, 24);
  const posAttr = curtainGeo.attributes.position;
  const baseX = new Float32Array(posAttr.count);
  const baseY = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) {
    baseX[i] = posAttr.getX(i);
    baseY[i] = posAttr.getY(i);
  }

  const curtainMat = new THREE.MeshStandardMaterial({
    map: makeWeaveTexture(),
    roughness: 0.9,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const curtain = new THREE.Mesh(curtainGeo, curtainMat);
  curtain.position.set(0, -0.08, 2.75);
  scene.add(curtain);

  function updateCurtain(drawProgress, time) {
    const rightEdge = 6.6;
    const minLeft = -6.6 + drawProgress * 10.6;
    const span = rightEdge - minLeft;
    const pleatAmp = 0.22 + drawProgress * 0.28;

    for (let i = 0; i < posAttr.count; i++) {
      const u = (baseX[i] + 6.6) / 13.2; // 0 left .. 1 right
      const yNorm = (3.65 - baseY[i]) / 7.3; // 0 top .. 1 bottom
      const sway = Math.sin(time * 1.1 + u * 5.0) * 0.05 * yNorm;
      const x = minLeft + u * span + Math.sin(u * Math.PI * 10) * 0.04 * yNorm;
      const z = Math.sin(u * Math.PI * 14) * pleatAmp * (0.35 + 0.65 * yNorm) + sway;
      posAttr.setXYZ(i, x, baseY[i], z);
    }
    posAttr.needsUpdate = true;
    curtainGeo.computeVertexNormals();
  }

  return {
    house,
    lights: [upLight1, upLight2, downLight1, downLight2],
    updateCurtain,
  };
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
  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 60);
  camera.position.set(0, 0.35, 11.4);

  const rig = buildHouseScene(scene);

  const camTargets = [
    { px: -0.6, py: 0.3, pz: 10.6, lx: -0.4, ly: 0.1, dim: 1.0 },
    { px: 1.8, py: 1.15, pz: 6.4, lx: 1.85, ly: 1.15, dim: 1.08 },
    { px: 1.5, py: -1.05, pz: 6.2, lx: 1.65, ly: -1.1, dim: 1.12 },
    { px: -2.0, py: -1.05, pz: 6.2, lx: -2.1, ly: -1.1, dim: 0.95 },
    { px: -0.2, py: 0.25, pz: 10.8, lx: 0, ly: 0.05, dim: 0.42 },
  ];

  let activeChap = -1;
  let scrollProgress = reduced ? 0.24 : 0;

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
      const targetProgress = 0.2 + idx * 0.18;
      window.scrollTo({
        top: theatre.offsetTop + maxScroll * targetProgress,
        behavior: 'smooth',
      });
    });
  });

  const lookTarget = new THREE.Vector3();
  const clock = new THREE.Clock();

  function tick() {
    requestAnimationFrame(tick);
    const t = clock.getElapsedTime();

    const p = scrollProgress;
    const curtainOpen = reduced ? 0.92 : THREE.MathUtils.clamp((p - 0.04) / 0.22, 0, 0.94);

    if (!reduced) {
      const heroVisible = p < 0.08;
      heroCopy.classList.toggle('is-hidden', !heroVisible);
      scrollCue.classList.toggle('is-hidden', p > 0.04);
      chapCard.classList.toggle('is-visible', p >= 0.1);
      if (veil) veil.style.opacity = heroVisible ? '1' : '0.28';
    }

    // Map progress 0.10 -> 0.98 across chapters 0..4
    const chapFloat = reduced ? 0 : THREE.MathUtils.clamp((p - 0.12) / 0.82, 0, 1) * 4;
    const idx0 = Math.floor(chapFloat);
    const idx1 = Math.min(4, idx0 + 1);
    const frac = chapFloat - idx0;

    setChapterUI(Math.round(chapFloat));

    const a = camTargets[idx0];
    const b = camTargets[idx1];
    const tx = THREE.MathUtils.lerp(a.px, b.px, frac);
    const ty = THREE.MathUtils.lerp(a.py, b.py, frac);
    const tz = THREE.MathUtils.lerp(a.pz, b.pz, frac);
    const lx = THREE.MathUtils.lerp(a.lx, b.lx, frac);
    const ly = THREE.MathUtils.lerp(a.ly, b.ly, frac);
    const dim = THREE.MathUtils.lerp(a.dim, b.dim, frac);

    camera.position.x += (tx - camera.position.x) * 0.08;
    camera.position.y += (ty - camera.position.y) * 0.08;
    camera.position.z += (tz - camera.position.z) * 0.08;

    lookTarget.x += (lx - lookTarget.x) * 0.08;
    lookTarget.y += (ly - lookTarget.y) * 0.08;
    lookTarget.z = 0;
    camera.lookAt(lookTarget);

    rig.lights.forEach((light, i) => {
      const base = i === 3 ? 3.4 : 3.0;
      light.intensity = base * dim;
    });

    rig.updateCurtain(curtainOpen, t);
    renderer.render(scene, camera);
  }

  tick();
}

/* --------------------------------------------------------------------------
 * 4. Rent Finder Calculator & Dynamic SVGs
 * ------------------------------------------------------------------------*/
function initCalculator() {
  const outHouse = document.getElementById('outHouse');
  const outRoom = document.getElementById('outRoom');
  const outSize = document.getElementById('outSize');
  const outMonthly = document.getElementById('outMonthly');
  const outDaily = document.getElementById('outDaily');
  const outRoomPart = document.getElementById('outRoomPart');
  const outPayDesc = document.getElementById('outPayDesc');
  const outTotalLabel = document.getElementById('outTotalLabel');
  const outTotal = document.getElementById('outTotal');
  const outDates = document.getElementById('outDates');
  const ringSvg = document.getElementById('ring');
  const ringLabel = document.getElementById('ringLabel');
  const termSvg = document.getElementById('termSvg');

  const spRoom = document.getElementById('spRoom');
  const spPower = document.getElementById('spPower');
  const spWater = document.getElementById('spWater');
  const spNet = document.getElementById('spNet');
  const spClean = document.getElementById('spClean');

  function drawRing(seats) {
    if (!ringSvg) return;
    const cx = 42;
    const cy = 42;
    const r = 31;
    let dots = '';
    for (let i = 0; i < seats; i++) {
      const angle = (i / seats) * Math.PI * 2 - Math.PI / 2;
      const x = (cx + Math.cos(angle) * r).toFixed(1);
      const y = (cy + Math.sin(angle) * r).toFixed(1);
      if (i === 0) {
        dots += `<circle cx="${x}" cy="${y}" r="4.2" fill="#E7B45A"/>`;
      } else {
        dots += `<circle cx="${x}" cy="${y}" r="3.6" fill="none" stroke="#6E5746" stroke-width="1.4"/>`;
      }
    }
    ringSvg.innerHTML = `
      <rect x="27" y="31" width="30" height="22" rx="5" fill="#A8764A"/>
      ${dots}
    `;
  }

  function drawTerms(months) {
    if (!termSvg) return;
    const fullWidth = months === 12 ? 780 : 655;
    const label = months === 12 ? 'Your room, 12 months' : 'Your room, 10 months';

    termSvg.innerHTML = `
      <line x1="20" y1="8" x2="20" y2="82" stroke="#C4B091" stroke-dasharray="3 4"/>
      <line x1="335" y1="8" x2="335" y2="82" stroke="#C4B091" stroke-dasharray="3 4"/>
      <line x1="600" y1="8" x2="600" y2="82" stroke="#C4B091" stroke-dasharray="3 4"/>
      <line x1="845" y1="8" x2="845" y2="82" stroke="#C4B091" stroke-dasharray="3 4"/>

      <rect x="38" y="14" width="${fullWidth}" height="24" rx="12" fill="#56633D"/>
      <text x="54" y="30" fill="#FFF4EA" font-family="Onest, sans-serif" font-size="13" font-weight="500">${label}</text>

      <rect x="52" y="50" width="220" height="16" rx="8" fill="#9C3A24"/>
      <text x="52" y="86" fill="#4A3A2E" font-family="Onest, sans-serif" font-size="13">Odd Sem</text>

      <rect x="355" y="50" width="230" height="16" rx="8" fill="#9C3A24"/>
      <text x="355" y="86" fill="#4A3A2E" font-family="Onest, sans-serif" font-size="13">Even Sem</text>

      <rect x="615" y="50" width="150" height="16" rx="8" fill="#9C3A24"/>
      <text x="615" y="86" fill="#4A3A2E" font-family="Onest, sans-serif" font-size="13">Summer</text>
    `;
  }

  function getSelected() {
    const houseKey = document.querySelector('input[name="house"]:checked')?.value || 'gulmohar';
    const roomKey = document.querySelector('input[name="room"]:checked')?.value || 'standard';
    const months = Number(document.querySelector('input[name="months"]:checked')?.value || 10);
    const pay = document.querySelector('input[name="pay"]:checked')?.value || 'semester';
    return { houseKey, roomKey, months, pay };
  }

  function priceFor(houseKey, roomKey, months) {
    const summerDiscount = months === 12 ? -500 : 0;
    return ROOMS[roomKey].base + HOUSES[houseKey].delta + summerDiscount;
  }

  function update() {
    const { houseKey, roomKey, months, pay } = getSelected();
    const house = HOUSES[houseKey];
    const room = ROOMS[roomKey];
    const monthly = priceFor(houseKey, roomKey, months);
    const daily = Math.round(monthly / 30);
    const total = monthly * months;
    const roomPart = monthly - BILLS_MONTHLY;

    // Update room cards dynamically
    Object.keys(ROOMS).forEach((rk) => {
      const priceEl = document.querySelector(`[data-room-price="${rk}"]`);
      const availEl = document.querySelector(`[data-room-avail="${rk}"]`);
      if (priceEl) priceEl.textContent = `${inr(priceFor(houseKey, rk, months))}/mo`;
      if (availEl) {
        const av = house.avail[rk];
        availEl.textContent = av;
        availEl.classList.toggle('is-wait', av.toLowerCase().includes('waiting'));
      }
    });

    outHouse.textContent = `${house.name} · ${house.shortAddr}`;
    outRoom.textContent = room.name;
    outSize.textContent = room.size;
    outMonthly.textContent = inr(monthly);
    outDaily.textContent = inr(daily);
    outRoomPart.textContent = inr(roomPart);

    spRoom.style.flexGrow = String(roomPart);
    spPower.style.flexGrow = '1100';
    spWater.style.flexGrow = '400';
    spNet.style.flexGrow = '450';
    spClean.style.flexGrow = '650';

    if (pay === 'semester') {
      const half = total / 2;
      const sem1 = half - BOOKING_HOLD;
      outPayDesc.textContent = `${inr(BOOKING_HOLD)} refundable booking hold now, 1st semester (${inr(sem1)}) on 25 Jul 2027, 2nd semester (${inr(half)}) on 5 Jan 2028.`;
    } else {
      const firstMonth = monthly - BOOKING_HOLD;
      const restCount = months - 1;
      outPayDesc.textContent = `${inr(BOOKING_HOLD)} booking hold now, 1st month less hold (${inr(firstMonth)}), then ${restCount} monthly payments of ${inr(monthly)} on the 1st.`;
    }

    outTotalLabel.textContent = `${months} months in total`;
    outTotal.textContent = inr(total);
    outDates.textContent =
      months === 12
        ? 'Keys on Sun, 1 Aug 2027, hand back on Mon, 31 Jul 2028'
        : 'Keys on Sun, 1 Aug 2027, hand back on Wed, 31 May 2028';

    drawRing(house.rooms);
    ringLabel.textContent = house.ringNote;
    drawTerms(months);
  }

  document.querySelectorAll('input[name="house"], input[name="room"], input[name="months"], input[name="pay"]').forEach((el) => {
    el.addEventListener('change', update);
  });

  // Footer house shortcuts pre-select the house
  document.querySelectorAll('a[data-house]').forEach((link) => {
    link.addEventListener('click', () => {
      const radio = document.querySelector(`input[name="house"][value="${link.dataset.house}"]`);
      if (radio) {
        radio.checked = true;
        update();
      }
    });
  });

  update();
  return { getSelected };
}

/* --------------------------------------------------------------------------
 * 5. Booking Modal
 * ------------------------------------------------------------------------*/
function initBookingModal(calc) {
  const dialog = document.getElementById('bookDialog');
  const closeBtn = document.getElementById('closeDialog');
  const doneClose = document.getElementById('doneClose');
  const formWrap = document.getElementById('bookFormWrap');
  const doneWrap = document.getElementById('bookDone');
  const form = document.getElementById('bookForm');

  const fName = document.getElementById('fName');
  const fEmail = document.getElementById('fEmail');
  const fRole = document.getElementById('fRole');
  const fHouse = document.getElementById('fHouse');
  const fRoom = document.getElementById('fRoom');
  const fDate = document.getElementById('fDate');
  const fTime = document.getElementById('fTime');
  const fAgree = document.getElementById('fAgree');

  const errName = document.getElementById('errName');
  const errEmail = document.getElementById('errEmail');
  const errDate = document.getElementById('errDate');
  const errTime = document.getElementById('errTime');
  const errAgree = document.getElementById('errAgree');

  const doneSummary = document.getElementById('doneSummary');
  const doneCode = document.getElementById('doneCode');

  function populateTimes() {
    const val = fDate.value;
    fTime.innerHTML = '<option value="">Choose a time</option>';
    if (!val) return;

    const d = new Date(`${val}T00:00:00`);
    const day = d.getDay();

    if (day === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'No viewings on Sunday (choose Mon to Sat)';
      fTime.appendChild(opt);
      return;
    }

    const slots =
      day === 6
        ? ['10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30']
        : ['16:00', '17:30'];

    slots.forEach((slot) => {
      const opt = document.createElement('option');
      opt.value = slot;
      opt.textContent = `${slot} IST`;
      fTime.appendChild(opt);
    });
  }

  function clearErrors() {
    [
      [fName, errName],
      [fEmail, errEmail],
      [fDate, errDate],
      [fTime, errTime],
      [fAgree, errAgree],
    ].forEach(([input, err]) => {
      input.removeAttribute('aria-invalid');
      err.textContent = '';
    });
  }

  function openModal(preset = {}) {
    clearErrors();
    formWrap.hidden = false;
    doneWrap.hidden = true;

    const current = calc.getSelected();
    fHouse.value = preset.house || current.houseKey || 'gulmohar';
    fRoom.value = preset.room || current.roomKey || 'standard';

    if (!fDate.value) {
      fDate.value = '2026-12-12';
    }
    populateTimes();

    dialog.showModal();
    fName.focus();
  }

  document.querySelectorAll('.open-book').forEach((btn) => {
    btn.addEventListener('click', () => openModal());
  });

  document.querySelectorAll('.open-book-room').forEach((btn) => {
    btn.addEventListener('click', () => openModal({ room: btn.dataset.room }));
  });

  const bookThisBtn = document.getElementById('bookThisBtn');
  if (bookThisBtn) {
    bookThisBtn.addEventListener('click', () => openModal(calc.getSelected()));
  }

  fDate.addEventListener('change', populateTimes);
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

    const emailVal = fEmail.value.trim();
    if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      fEmail.setAttribute('aria-invalid', 'true');
      errEmail.textContent = 'Please enter a valid email address.';
      ok = false;
    }

    if (!fDate.value) {
      fDate.setAttribute('aria-invalid', 'true');
      errDate.textContent = 'Choose a date for your viewing.';
      ok = false;
    } else if (new Date(`${fDate.value}T00:00:00`).getDay() === 0) {
      fDate.setAttribute('aria-invalid', 'true');
      errDate.textContent = 'Houses rest on Sundays. Pick a weekday or Saturday.';
      ok = false;
    }

    if (!fTime.value) {
      fTime.setAttribute('aria-invalid', 'true');
      errTime.textContent = 'Pick a viewing slot.';
      ok = false;
    }

    if (!fAgree.checked) {
      fAgree.setAttribute('aria-invalid', 'true');
      errAgree.textContent = 'Please confirm you know viewings take place in a lived-in house.';
      ok = false;
    }

    if (!ok) return;

    const houseName = HOUSES[fHouse.value]?.name || 'Gulmohar House';
    const roomName = ROOMS[fRoom.value]?.name || 'The Standard';
    const mmdd = fDate.value.slice(5).replace('-', '');
    const suffix = String(Math.floor(1000 + Math.random() * 9000));

    doneSummary.textContent = `${fName.value.trim()} (${fRole.value.toLowerCase()}) is booked to view ${roomName} at ${houseName} on ${fDate.value} at ${fTime.value} IST. We have sent details to ${emailVal}.`;
    doneCode.textContent = `SS-${mmdd}-${suffix}`;

    formWrap.hidden = true;
    doneWrap.hidden = false;
  });
}

initHeader();
initReveals();
initStage3D();
const calc = initCalculator();
initBookingModal(calc);
