import * as THREE from 'three';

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
    title: 'Candlelit balcony for two',
    body: 'Open the French balcony doors onto your private wooden deck lit with warm fairy lights and brass lanterns—cane chairs, woollen shawls, steaming Darjeeling tea, and Mount Kanchenjunga glowing in rose-gold twilight.',
    pills: ['Warm Fairy Lights', 'Lanterns & Shawls', 'Rose-Gold Kanchenjunga'],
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
 * 3. Procedural Velvet & Timber Door Textures (WebGL Overlay)
 * ------------------------------------------------------------------------*/
function makeVelvetCurtainTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, '#5E1E13');
  g.addColorStop(0.5, '#8E3220');
  g.addColorStop(1, '#541A10');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);

  for (let x = 0; x < c.width; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(255,220,200,0.06)' : 'rgba(15,5,2,0.18)';
    ctx.fillRect(x, 0, 2, c.height);
  }

  ctx.fillStyle = 'rgba(231, 180, 90, 0.85)';
  ctx.fillRect(0, 466, c.width, 8);
  ctx.fillRect(0, 482, c.width, 4);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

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
    ctx.fillStyle = 'rgba(20, 10, 4, 0.42)';
    ctx.fillRect(0, y0, 512, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildDoubleCurtains(scene) {
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe7b45a, roughness: 0.4, metalness: 0.35 });
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 22, 16), goldMat);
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
    const geo = new THREE.PlaneGeometry(8.6, 8.6, 48, 20);
    const pos = geo.attributes.position;
    const baseX = new Float32Array(pos.count);
    const baseY = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      baseX[i] = pos.getX(i);
      baseY[i] = pos.getY(i);
    }
    const mesh = new THREE.Mesh(geo, curtainMat);
    mesh.position.set(sideSign * 4.05, -0.1, 5.35);
    scene.add(mesh);
    return { mesh, geo, pos, baseX, baseY, sideSign };
  }

  const left = makeHalf(-1);
  const right = makeHalf(1);

  function update(openFactor, visibleHalfW, time) {
    const innerX = visibleHalfW * openFactor;
    const compress = THREE.MathUtils.clamp(1 - openFactor * 0.36, 0.56, 1);
    const halfPanelW = 4.3 * compress;
    const pleatAmp = 0.24 + openFactor * 0.16;

    [left, right].forEach((panel) => {
      const { mesh, geo, pos, baseX, baseY, sideSign } = panel;
      mesh.position.x = sideSign * (innerX + halfPanelW);
      mesh.position.z = 5.35;

      for (let i = 0; i < pos.count; i++) {
        const u = (baseX[i] + 4.3) / 8.6;
        const yNorm = (4.3 - baseY[i]) / 8.6;
        const x = baseX[i] * compress;
        const sway = Math.sin(time * 1.15 + u * 4.5 + sideSign) * 0.035 * yNorm;
        const z = Math.sin(u * Math.PI * 12) * pleatAmp * (0.35 + 0.65 * yNorm) + sway;
        pos.setXYZ(i, x, baseY[i], z);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    });
  }

  return { update };
}

function buildDoorPortal(scene) {
  const group = new THREE.Group();
  group.position.set(0, 0, 2.2);
  scene.add(group);

  const woodTex = makeWoodTexture('#5C3721', '#2B160B', 6);
  const frameMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.72,
    transparent: true,
    opacity: 0,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe7b45a,
    roughness: 0.35,
    metalness: 0.5,
    transparent: true,
    opacity: 0,
  });

  // Outer timber doorframe
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.35), frameMat);
  jambL.position.set(-1.55, 0, 0);
  group.add(jambL);

  const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.35), frameMat);
  jambR.position.set(1.55, 0, 0);
  group.add(jambR);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.55, 0.35), frameMat);
  lintel.position.set(0, 2.65, 0);
  group.add(lintel);

  // Swinging panelled front door leaf
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.35, 0, 0);
  group.add(doorPivot);

  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(2.7, 4.9, 0.14), frameMat);
  doorLeaf.position.set(1.35, 0, 0);
  doorPivot.add(doorLeaf);

  const handle = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), brassMat);
  handle.position.set(2.38, -0.08, 0.11);
  doorPivot.add(handle);

  function update(opacity, openAmt, zoomProgress) {
    group.visible = opacity > 0.01;
    frameMat.opacity = opacity;
    brassMat.opacity = opacity;
    doorPivot.rotation.y = -openAmt * 1.85;
    group.position.z = 1.6 + zoomProgress * 4.8;
  }

  return { update };
}

/* --------------------------------------------------------------------------
 * 4. Photorealistic 5-Scene Cinema + 3D Curtains & Door Fly-Through
 * ------------------------------------------------------------------------*/
function initStage3D() {
  const canvas = document.getElementById('gl');
  const theatre = document.getElementById('hero');
  const layers = Array.from(document.querySelectorAll('.cinema-layer'));
  const heroCopy = document.getElementById('heroCopy');
  const veil = document.querySelector('.veil');
  const chapCard = document.getElementById('chapCard');
  const scrollCue = document.getElementById('scrollCue');
  const capKicker = document.getElementById('capKicker');
  const capTitle = document.getElementById('capTitle');
  const capBody = document.getElementById('capBody');
  const capPills = document.getElementById('capPills');
  const chapBtns = Array.from(document.querySelectorAll('#chapNav button'));

  if (!canvas || !theatre || !layers.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 100);
  camera.position.set(0, 0, 11.4);

  const hemi = new THREE.HemisphereLight(0xffe9c8, 0x3b2a20, 1.05);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe4b8, 1.35);
  sun.position.set(8, 12, 9);
  scene.add(sun);

  const curtains = buildDoubleCurtains(scene);
  const doorPortal = buildDoorPortal(scene);

  // Subtle floating golden sun-motes in 3D space
  const moteCount = 55;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 14;
    motePos[i * 3 + 1] = (Math.random() - 0.5) * 7;
    motePos[i * 3 + 2] = -2 + Math.random() * 6;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const motes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({
      color: 0xffe4a8,
      size: 0.042,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    })
  );
  scene.add(motes);

  let activeChap = -1;
  let scrollProgress = reduced ? 0.2 : 0;
  let smoothProgress = scrollProgress;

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
        layers.forEach((img, i) => {
          img.style.opacity = i === idx ? '1' : '0';
          img.style.transform = 'scale(1.02)';
        });
        return;
      }
      const maxScroll = theatre.offsetHeight - window.innerHeight;
      const stops = [0.18, 0.41, 0.61, 0.80, 0.97];
      window.scrollTo({
        top: theatre.offsetTop + maxScroll * stops[idx],
        behavior: 'smooth',
      });
    });
  });

  function updateCinema(p, t) {
    // 5 photographic scene intervals with overlapping smooth cross-fades
    const s0Opacity = 1 - THREE.MathUtils.smoothstep(p, 0.25, 0.34);
    const s1Opacity =
      THREE.MathUtils.smoothstep(p, 0.24, 0.34) * (1 - THREE.MathUtils.smoothstep(p, 0.48, 0.56));
    const s2Opacity =
      THREE.MathUtils.smoothstep(p, 0.46, 0.55) * (1 - THREE.MathUtils.smoothstep(p, 0.67, 0.75));
    const s3Opacity =
      THREE.MathUtils.smoothstep(p, 0.66, 0.74) * (1 - THREE.MathUtils.smoothstep(p, 0.84, 0.92));
    const s4Opacity = THREE.MathUtils.smoothstep(p, 0.83, 0.91);

    const opacities = [s0Opacity, s1Opacity, s2Opacity, s3Opacity, s4Opacity];

    // Gentle ambient drift + scroll Ken Burns motion per photograph
    const driftX = Math.sin(t * 0.25) * 0.5;
    const driftY = Math.cos(t * 0.2) * 0.35;

    // Scene 0: Starts centered panoramic, then zooms smoothly toward homestay front door (76% 58%)
    const doorZoom = THREE.MathUtils.smoothstep(p, 0.18, 0.34);
    const s0Scale = 1.02 + THREE.MathUtils.clamp(p / 0.2, 0, 1) * 0.06 + doorZoom * 0.72;
    const ox = THREE.MathUtils.lerp(50, 76, doorZoom);
    const oy = THREE.MathUtils.lerp(50, 58, doorZoom);
    layers[0].style.opacity = String(opacities[0]);
    layers[0].style.transformOrigin = `${ox}% ${oy}%`;
    layers[0].style.transform = `translate3d(${driftX * (1 - doorZoom)}%, ${driftY * (1 - doorZoom)}%, 0) scale(${s0Scale})`;

    // Scene 1: Bedroom entrance push-in
    const p1 = THREE.MathUtils.clamp((p - 0.24) / 0.32, 0, 1);
    layers[1].style.opacity = String(opacities[1]);
    layers[1].style.transform = `translate3d(${driftX * 0.4}%, ${driftY * 0.4}%, 0) scale(${1.0 + p1 * 0.12})`;

    // Scene 2: Dining hearth & momos table gentle pan
    const p2 = THREE.MathUtils.clamp((p - 0.46) / 0.29, 0, 1);
    layers[2].style.opacity = String(opacities[2]);
    layers[2].style.transform = `translate3d(${(0.5 - p2) * 2.4}%, ${driftY * 0.3}%, 0) scale(${1.06 + p2 * 0.08})`;

    // Scene 3: Balcony French doors & steaming Darjeeling tea push-in
    const p3 = THREE.MathUtils.clamp((p - 0.66) / 0.26, 0, 1);
    layers[3].style.opacity = String(opacities[3]);
    layers[3].style.transform = `translate3d(${driftX * 0.3}%, 0, 0) scale(${1.02 + p3 * 0.14})`;

    // Scene 4: Mount Kanchenjunga sunrise vista
    const p4 = THREE.MathUtils.clamp((p - 0.83) / 0.17, 0, 1);
    layers[4].style.opacity = String(opacities[4]);
    layers[4].style.transform = `translate3d(${driftX * 0.4}%, ${driftY * 0.3}%, 0) scale(${1.03 + p4 * 0.1})`;
  }

  const clock = new THREE.Clock();

  function tick() {
    requestAnimationFrame(tick);
    const t = clock.getElapsedTime();

    smoothProgress += (scrollProgress - smoothProgress) * 0.07;
    const p = smoothProgress;

    // Responsive visible half-width at the curtain plane (z=5.35, distance=6.05 from camera z=11.4)
    const visibleHalfW = Math.tan(THREE.MathUtils.degToRad(20)) * 6.05 * camera.aspect;

    // 0.16 at y=0 (dramatic theater curtains framing central peak peek) -> 0.78 at Chapter 1 -> 1.18 clear for Chapters 2-5
    let openFactor;
    if (reduced) {
      openFactor = 0.78;
    } else if (p < 0.2) {
      openFactor = 0.16 + THREE.MathUtils.smoothstep(p, 0.0, 0.18) * 0.62;
    } else {
      openFactor = 0.78 + THREE.MathUtils.smoothstep(p, 0.2, 0.28) * 0.42;
    }

    if (!reduced) {
      const heroVisible = p < 0.07;
      heroCopy.classList.toggle('is-hidden', !heroVisible);
      scrollCue.classList.toggle('is-hidden', p > 0.04);
      chapCard.classList.toggle('is-visible', p >= 0.08);
      if (veil) veil.style.opacity = heroVisible ? '1' : '0.12';
    }

    let chapIdx = 0;
    if (p >= 0.84) chapIdx = 4;
    else if (p >= 0.67) chapIdx = 3;
    else if (p >= 0.49) chapIdx = 2;
    else if (p >= 0.28) chapIdx = 1;
    else chapIdx = 0;
    setChapterUI(chapIdx);

    // 3D wooden doorway transition during Chapter 1 -> Chapter 2
    const doorFade =
      THREE.MathUtils.smoothstep(p, 0.21, 0.26) * (1 - THREE.MathUtils.smoothstep(p, 0.34, 0.4));
    const doorOpenAmt = THREE.MathUtils.smoothstep(p, 0.24, 0.34);
    const doorZoom = THREE.MathUtils.smoothstep(p, 0.23, 0.39);
    doorPortal.update(doorFade * 0.92, doorOpenAmt, doorZoom);

    updateCinema(p, t);

    motes.rotation.y = t * 0.014;
    motes.position.y = Math.sin(t * 0.4) * 0.14;
    const balconyGlow = p >= 0.65 && p <= 0.88 ? 1 : 0;
    motes.material.size = THREE.MathUtils.lerp(motes.material.size, balconyGlow ? 0.068 : 0.042, 0.06);
    motes.material.opacity = THREE.MathUtils.lerp(motes.material.opacity, balconyGlow ? 0.78 : 0.45, 0.06);

    curtains.update(openFactor, visibleHalfW, t);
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

    [outNightly, outTotal].forEach((el) => {
      el.classList.remove('is-popping');
      void el.offsetWidth;
      el.classList.add('is-popping');
    });

    if (calcWaBtn) {
      const mealDesc = meals === 'full' ? 'Full Board (Breakfast + Dinner)' : 'Bed & Morning Tea';
      const msg =
        `Hi Tessimo Technology, I tried your Tessimo Homes website demo (tested ${cottage.name} · ${room.name} · ${nights} nights · ${mealDesc} · ${inr(total)}) and would like to get a custom website built for my homestay/hotel. Please share pricing & timeline.`;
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
      `Hi Tessimo Technology, I just tested the onsite booking demo (${ref} · ${cottageName} · ${roomName} · ${inr(total)}) on your Tessimo Homes showcase and want to get a website + booking system like this built for my business!`
    );

    formWrap.hidden = true;
    doneWrap.hidden = false;
  });
}

/* --------------------------------------------------------------------------
 * 7. Smooth GSAP Scroll Choreography Across Lower Sections
 * ------------------------------------------------------------------------*/
function initSectionAnimations() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);

  const staggerReveal = (selector, triggerSel, extra = {}) => {
    const els = document.querySelectorAll(selector);
    if (!els.length) return;
    gsap.from(els, {
      y: extra.y ?? 26,
      x: extra.x ?? 0,
      opacity: 0,
      duration: extra.duration ?? 0.75,
      stagger: extra.stagger ?? 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: triggerSel,
        start: 'top 84%',
        once: true,
      },
    });
  };

  staggerReveal('#homestay .specs > div', '#homestay .specs', { y: 24, stagger: 0.08 });
  staggerReveal('#hills .house-grid .choice-card', '#hills .house-grid', { y: 22, stagger: 0.07 });
  staggerReveal('#hills .room-grid .choice-card', '#hills .room-grid', { y: 22, stagger: 0.09 });
  staggerReveal('#food .food-pill', '#food .food-strip', { y: 28, stagger: 0.1 });
  staggerReveal('#rooms .plan', '#rooms .plans', { y: 34, stagger: 0.12 });
  staggerReveal('#whatsapp-cta h2, #whatsapp-cta .cta-side', '#whatsapp-cta', { y: 24, stagger: 0.14 });

  // Alternating horizontal entry for guest quotes
  [
    ['#food .q1', -20, 0],
    ['#food .q2', 20, 0],
    ['#food .q3', 0, 26],
  ].forEach(([sel, xVal, yVal]) => {
    const el = document.querySelector(sel);
    if (!el) return;
    gsap.from(el, {
      x: xVal,
      y: yVal,
      opacity: 0,
      duration: 0.85,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: el,
        start: 'top 86%',
        once: true,
      },
    });
  });

  // Animate seasonal chart bars horizontally when scrolled into view
  const seasonBars = document.querySelectorAll('#seasonSvg rect');
  if (seasonBars.length) {
    gsap.from(seasonBars, {
      scaleX: 0,
      transformOrigin: 'left center',
      duration: 0.9,
      stagger: 0.1,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: '#seasonSvg',
        start: 'top 88%',
        once: true,
      },
    });
  }
}

initHeader();
initReveals();
initStage3D();
const calc = initCalculator();
initBookingDemo(calc);
initSectionAnimations();
