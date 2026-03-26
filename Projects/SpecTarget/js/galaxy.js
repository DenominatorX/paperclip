// MaxTarget — Three.js Galaxy Visualization
// Interactive star map showing SpecTarget's competitive universe

(function() {
  let scene, camera, renderer, starGroup, orbitGroup, labelGroup;
  let stars = {};
  let raycaster, mouse;
  let hoveredStar = null;
  let selectedStar = null;
  let animationId;
  let clock;
  let speed = 0.3;
  let glowIntensity = 0.7;
  let showOrbits = true;
  let showLabels = true;
  let autoRotate = true;
  let cameraTheta = 0, cameraPhi = Math.PI / 3;
  let cameraRadius = 28;
  let isDragging = false;
  let lastMouse = { x: 0, y: 0 };
  let activeCategories = new Set(['focus', 'direct', 'regional', 'platform', 'national', 'dominant']);

  // --- Enhancement 1: Threat Radar Sweep ---
  let radarGroup = null;
  let radarAngle = 0;
  let showRadar = true;

  // --- Enhancement 2: Sonar Pulse Rings ---
  let sonarRings = [];
  let sonarTimer = 0;
  const SONAR_INTERVAL = 2.5;

  // --- Enhancement 4: Connection Web ---
  const CONNECTIONS = [
    { from: 'spectarget', to: 'iqm', label: 'Partner', color: 0x22c55e },
    { from: 'spectarget', to: 'simplifi', label: 'Platform', color: 0xa855f7 },
    { from: 'spectarget', to: 'trade-desk', label: 'DSP', color: 0xa855f7 },
    { from: 'moving-traffic', to: 'two-wheels', label: 'Direct Rivals', color: 0xff6b35 },
    { from: 'google', to: 'meta', label: 'Duopoly', color: 0xf97316 },
    { from: 'spectarget', to: 'moving-traffic', label: 'Threat', color: 0xef4444 },
  ];
  let connectionLines = [];
  let showConnections = false;

  // --- Enhancement 5: Cinematic Tour Mode ---
  let tourMode = false;
  let tourQueue = [];
  let tourIndex = 0;
  let tourTimer = 0;
  const TOUR_DWELL = 3.5;

  function init() {
    const canvas = document.getElementById('galaxy-canvas');
    if (!canvas) return;

    // Scene
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x080807, 0.004);
    clock = new THREE.Clock();

    // Camera — near clipping fix (0.5 reduces artifacts)
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.5, 500);
    updateCameraPosition();

    // Renderer
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x080807, 1);
    renderer.shadowMap.enabled = false;
    renderer.sortObjects = true;

    // Raycaster for interaction
    raycaster = new THREE.Raycaster();
    raycaster.params.Points.threshold = 0.8;
    mouse = new THREE.Vector2();

    // Groups
    starGroup = new THREE.Group();
    orbitGroup = new THREE.Group();
    labelGroup = new THREE.Group();
    scene.add(starGroup);
    scene.add(orbitGroup);
    scene.add(labelGroup);

    // Background stars
    createBackgroundStars();

    // Galaxy core glow
    createGalaxyCore();

    // Company stars
    createCompanyStars();

    // Enhancement 1: Radar sweep
    createRadarSweep();

    // Enhancement 4: Connection web
    createConnectionWeb();

    // Event listeners
    window.addEventListener('resize', onResize);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('click', onCanvasClick);
    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('wheel', onWheel, { passive: true });

    // Touch events
    canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });

    // Controls
    setupControls();

    // HUD
    document.getElementById('hud-count').textContent = ALL_COMPANIES.length;

    // Start animation
    animate();
  }

  function createBackgroundStars() {
    const count = 5000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 50 + Math.random() * 150;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.3;
      positions[i * 3 + 2] = r * Math.cos(phi);
      sizes[i] = Math.random() * 3 + 0.5; // slightly bigger

      // Varied star colors
      const t = Math.random();
      const starType = Math.random();
      if (starType < 0.3) {
        // Blue-white hot stars
        colors[i * 3] = 0.7 + t * 0.3; colors[i * 3 + 1] = 0.75 + t * 0.25; colors[i * 3 + 2] = 1.0;
      } else if (starType < 0.6) {
        // Yellow-white stars
        colors[i * 3] = 1.0; colors[i * 3 + 1] = 0.92 + t * 0.08; colors[i * 3 + 2] = 0.7 + t * 0.3;
      } else if (starType < 0.8) {
        // Pure white
        colors[i * 3] = 0.9 + t * 0.1; colors[i * 3 + 1] = 0.9 + t * 0.1; colors[i * 3 + 2] = 0.95 + t * 0.05;
      } else {
        // Orange-red giant
        colors[i * 3] = 1.0; colors[i * 3 + 1] = 0.4 + t * 0.3; colors[i * 3 + 2] = 0.2 + t * 0.2;
      }
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.4,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      sizeAttenuation: true,
    });

    scene.add(new THREE.Points(geometry, material));
  }

  function createGalaxyCore() {
    // Nebula center glow
    const coreGeom = new THREE.SphereGeometry(1.5, 32, 32);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0x001533,
      transparent: true,
      opacity: 0.8,
    });
    scene.add(new THREE.Mesh(coreGeom, coreMat));

    // Glowing disk
    const diskGeom = new THREE.RingGeometry(2, 8, 64);
    const diskMat = new THREE.MeshBasicMaterial({
      color: 0x001144,
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide,
    });
    const disk = new THREE.Mesh(diskGeom, diskMat);
    disk.rotation.x = Math.PI / 2;
    scene.add(disk);

    // Center point — bright white hot
    const centerGeom = new THREE.SphereGeometry(0.5, 32, 32);
    const centerMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    scene.add(new THREE.Mesh(centerGeom, centerMat));

    // Bright inner glow sprite
    const coreGlowCanvas = document.createElement('canvas');
    coreGlowCanvas.width = 256; coreGlowCanvas.height = 256;
    const cgCtx = coreGlowCanvas.getContext('2d');
    const cgGrad = cgCtx.createRadialGradient(128,128,0,128,128,128);
    cgGrad.addColorStop(0, 'rgba(255,255,255,1)');
    cgGrad.addColorStop(0.1, 'rgba(200,180,255,0.9)');
    cgGrad.addColorStop(0.4, 'rgba(140,100,255,0.4)');
    cgGrad.addColorStop(0.7, 'rgba(80,60,180,0.15)');
    cgGrad.addColorStop(1, 'rgba(0,0,0,0)');
    cgCtx.fillStyle = cgGrad;
    cgCtx.fillRect(0,0,256,256);
    const coreGlowTex = new THREE.CanvasTexture(coreGlowCanvas);
    const coreGlowMat = new THREE.SpriteMaterial({ map: coreGlowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const coreGlowSprite = new THREE.Sprite(coreGlowMat);
    coreGlowSprite.scale.set(12, 12, 1);
    scene.add(coreGlowSprite);

    // Spiral arm particles
    createSpiralArms();
  }

  function createSpiralArms() {
    const arms = 3;
    const starsPerArm = 400;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(arms * starsPerArm * 3);
    const colors = new Float32Array(arms * starsPerArm * 3);

    let idx = 0;
    for (let arm = 0; arm < arms; arm++) {
      const armOffset = (arm / arms) * Math.PI * 2;
      for (let i = 0; i < starsPerArm; i++) {
        const t = i / starsPerArm;
        const angle = armOffset + t * Math.PI * 4;
        const radius = 2 + t * 22;
        const spread = (Math.random() - 0.5) * radius * 0.3;
        const x = Math.cos(angle) * radius + spread;
        const z = Math.sin(angle) * radius + spread;
        const y = (Math.random() - 0.5) * 0.8;

        positions[idx * 3] = x;
        positions[idx * 3 + 1] = y;
        positions[idx * 3 + 2] = z;

        // Vary arm colors: inner = warm white, outer = blue-purple
        const warmth = Math.random();
        const brightness = 0.3 + (1 - t) * 0.5;
        if (warmth < 0.4) {
          colors[idx * 3] = brightness * 0.9; colors[idx * 3 + 1] = brightness * 0.85; colors[idx * 3 + 2] = brightness;
        } else {
          colors[idx * 3] = brightness * 0.5; colors[idx * 3 + 1] = brightness * 0.65; colors[idx * 3 + 2] = brightness;
        }
        idx++;
      }
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.18,
      vertexColors: true,
      transparent: true,
      opacity: 0.5,
      sizeAttenuation: true,
    });
    scene.add(new THREE.Points(geometry, mat));
  }

  function createCompanyStars() {
    ALL_COMPANIES.forEach(company => {
      createStarForCompany(company);
      if (company.orbitRadius > 0) {
        createOrbitRing(company);
      }
    });
  }

  function createStarForCompany(company) {
    const group = new THREE.Group();
    const angle = company.orbitAngle || 0;
    const r = company.orbitRadius || 0;

    group.position.x = Math.cos(angle) * r;
    group.position.z = Math.sin(angle) * r;
    group.position.y = (Math.random() - 0.5) * 0.5;
    group.userData = company;

    // Core sphere — higher quality segments
    const size = company.size3d || 1.0;
    const geom = new THREE.SphereGeometry(size * 0.35, 32, 32);
    const mat = new THREE.MeshBasicMaterial({ color: company.color || 0xffffff });
    const mesh = new THREE.Mesh(geom, mat);
    group.add(mesh);

    // Glow sprite — 256x256, 8-stop gradient, additive blending
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    const hex = '#' + (company.color || 0xffffff).toString(16).padStart(6, '0');
    gradient.addColorStop(0, '#ffffff');           // pure white hot center
    gradient.addColorStop(0.05, hex + 'ff');       // star color
    gradient.addColorStop(0.2, hex + 'dd');
    gradient.addColorStop(0.4, hex + '88');
    gradient.addColorStop(0.6, hex + '44');
    gradient.addColorStop(0.8, hex + '18');
    gradient.addColorStop(0.92, hex + '08');
    gradient.addColorStop(1, hex + '00');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
    const texture = new THREE.CanvasTexture(canvas);
    const spriteMat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.scale.set(size * 3.5, size * 3.5, 1);
    group.add(sprite);

    // Outer halo sprite (additive, wide, low opacity)
    const haloCanvas = document.createElement('canvas');
    haloCanvas.width = 128; haloCanvas.height = 128;
    const hCtx = haloCanvas.getContext('2d');
    const hGrad = hCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
    hGrad.addColorStop(0, hex + '22');
    hGrad.addColorStop(0.4, hex + '11');
    hGrad.addColorStop(1, hex + '00');
    hCtx.fillStyle = hGrad;
    hCtx.fillRect(0, 0, 128, 128);
    const haloTex = new THREE.CanvasTexture(haloCanvas);
    const haloMat = new THREE.SpriteMaterial({
      map: haloTex, transparent: true, opacity: 0.6,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.scale.set(size * 8, size * 8, 1);
    group.add(halo);
    group.userData.haloSprite = halo;

    // Label for all companies
    const labelCanvas = createLabelCanvas(company.name, company.isFocus || false);
    const labelTexture = new THREE.CanvasTexture(labelCanvas);
    const labelMat = new THREE.SpriteMaterial({ map: labelTexture, transparent: true, depthWrite: false });
    const label = new THREE.Sprite(labelMat);
    const labelWidth = company.isFocus ? 6 : 4.5;
    const labelHeight = company.isFocus ? 1.5 : 1.1;
    label.scale.set(labelWidth, labelHeight, 1);
    label.position.y = size * 2.5 + 0.3;
    label.userData.isLabel = true;
    group.add(label);

    // Interactive hitbox (invisible larger sphere)
    const hitGeom = new THREE.SphereGeometry(size * 1.2, 8, 8);
    const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 });
    const hitMesh = new THREE.Mesh(hitGeom, hitMat);
    hitMesh.userData = company;
    hitMesh.userData.isStar = true;
    group.add(hitMesh);

    // Special pulsing red ring for SpecTarget focus star
    if (company.isFocus) {
      const ringGeo = new THREE.RingGeometry(size * 0.8, size * 1.1, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xEB1C24, transparent: true, opacity: 0.7, side: THREE.DoubleSide
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.userData.isPulseRing = true;
      group.add(ring);
      group.userData.pulseRing = ring;
    }

    group.userData.orbitAngle = company.orbitAngle || 0;
    group.userData.orbitRadius = company.orbitRadius || 0;
    group.userData.orbitSpeed = company.orbitSpeed || 0.1;
    group.userData.company = company;
    group.userData.coreMesh = mesh;
    group.userData.glowSprite = sprite;

    starGroup.add(group);
    stars[company.id] = group;
  }

  function createLabelCanvas(text, isFocus) {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 72;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 320, 72);
    const fontSize = isFocus ? 24 : 16;
    ctx.font = `${isFocus ? 'bold ' : ''}${fontSize}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Drop shadow for readability
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 1;
    // Stroke (outline) for legibility against dark background
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.lineWidth = 3;
    ctx.strokeText(text, 160, 36);
    // Fill
    ctx.fillStyle = isFocus ? '#EB1C24' : 'rgba(240,235,230,0.92)';
    ctx.fillText(text, 160, 36);
    return canvas;
  }

  function createOrbitRing(company) {
    const r = company.orbitRadius;
    const pts = [];
    const segs = 128;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
    }
    const geom = new THREE.BufferGeometry().setFromPoints(pts);
    const opacity = company.category === 'focus' ? 0.25 : 0.08;
    const color = company.category === 'focus' ? 0xEB1C24 : 0x334455;
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
    orbitGroup.add(new THREE.Line(geom, mat));
  }

  // --- Enhancement 1: Threat Radar Sweep ---
  function createRadarSweep() {
    radarGroup = new THREE.Group();
    const trailCount = 6;
    for (let i = 0; i <= trailCount; i++) {
      const opacity = i === 0 ? 0.85 : (0.5 * (1 - i / trailCount));
      const mat = new THREE.LineBasicMaterial({ color: 0xEB1C24, transparent: true, opacity });
      const pts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(26, 0, 0)];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const line = new THREE.Line(geo, mat);
      line.userData.trailIndex = i;
      radarGroup.add(line);
    }
    scene.add(radarGroup);
  }

  // --- Enhancement 2: Sonar Pulse Rings ---
  function createSonarRing() {
    const geo = new THREE.RingGeometry(0.1, 0.2, 64);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xEB1C24,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(geo, mat);
    ring.rotation.x = Math.PI / 2;
    ring.userData.age = 0;
    ring.userData.maxAge = 3.5;

    // Position at SpecTarget's current location if available
    const stStar = stars['spectarget'];
    if (stStar) {
      ring.position.copy(stStar.position);
      ring.position.y = 0;
    }

    scene.add(ring);
    sonarRings.push(ring);
  }

  // --- Enhancement 3: Galaxy Search ---
  function galaxySearch(term) {
    const t = (term || '').toLowerCase().trim();
    Object.values(stars).forEach(starObj => {
      const co = starObj.userData.company;
      const matches = !t ||
        co.name.toLowerCase().includes(t) ||
        co.category.toLowerCase().includes(t) ||
        (co.tagline || '').toLowerCase().includes(t) ||
        (co.services || []).some(s => s.toLowerCase().includes(t)) ||
        (co.description || '').toLowerCase().includes(t);

      const sprite = starObj.userData.glowSprite;
      if (sprite) {
        if (!t) {
          sprite.material.opacity = 0.85;
          sprite.scale.set(co.size3d * 3.5, co.size3d * 3.5, 1);
        } else if (matches) {
          sprite.material.opacity = 1.0;
          sprite.scale.set(co.size3d * 5.5, co.size3d * 5.5, 1);
        } else {
          sprite.material.opacity = 0.12;
          sprite.scale.set(co.size3d * 2, co.size3d * 2, 1);
        }
      }
    });
  }
  window.galaxySearch = galaxySearch;

  // --- Enhancement 4: Connection Web ---
  function createConnectionWeb() {
    CONNECTIONS.forEach(conn => {
      const fromStar = stars[conn.from];
      const toStar = stars[conn.to];
      if (!fromStar || !toStar) return;

      const mat = new THREE.LineBasicMaterial({ color: conn.color, transparent: true, opacity: 0.4 });
      const pts = [fromStar.position.clone(), toStar.position.clone()];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const line = new THREE.Line(geo, mat);
      line.userData.fromId = conn.from;
      line.userData.toId = conn.to;
      line.userData.label = conn.label;
      line.visible = false;
      connectionLines.push(line);
      scene.add(line);
    });
  }

  function updateConnectionLines() {
    connectionLines.forEach(line => {
      if (!showConnections) { line.visible = false; return; }
      const fromStar = stars[line.userData.fromId];
      const toStar = stars[line.userData.toId];
      if (!fromStar || !toStar) return;
      const positions = line.geometry.attributes.position;
      positions.setXYZ(0, fromStar.position.x, fromStar.position.y, fromStar.position.z);
      positions.setXYZ(1, toStar.position.x, toStar.position.y, toStar.position.z);
      positions.needsUpdate = true;
      line.visible = true;
    });
  }

  // --- Enhancement 5: Cinematic Tour Mode ---
  function startCinematicTour() {
    tourMode = true;
    tourQueue = Object.keys(stars);
    tourIndex = 0;
    tourTimer = 0;
    autoRotate = false;
    const btn = document.getElementById('tour-btn');
    if (btn) btn.textContent = '⏹ Stop Tour';
    // Immediately show first star
    const firstId = tourQueue[0];
    const firstCompany = ALL_COMPANIES.find(c => c.id === firstId);
    if (firstCompany) { showStarInfo(firstCompany); zoomToStar(firstId); }
  }

  function stopCinematicTour() {
    tourMode = false;
    autoRotate = true;
    const btn = document.getElementById('tour-btn');
    if (btn) btn.textContent = '🎬 Cinematic Tour';
    document.getElementById('star-info').classList.remove('visible');
  }

  window.startCinematicTour = startCinematicTour;
  window.stopCinematicTour = stopCinematicTour;
  Object.defineProperty(window, 'tourMode', { get: () => tourMode });

  function setupControls() {
    // Category toggles
    document.querySelectorAll('.star-toggle').forEach(toggle => {
      toggle.addEventListener('change', e => {
        const cat = e.target.dataset.category;
        if (e.target.checked) activeCategories.add(cat);
        else activeCategories.delete(cat);
        updateStarVisibility();
      });
    });

    document.getElementById('show-orbits').addEventListener('change', e => {
      showOrbits = e.target.checked;
      orbitGroup.visible = showOrbits;
    });

    document.getElementById('show-labels').addEventListener('change', e => {
      showLabels = e.target.checked;
    });

    document.getElementById('auto-rotate').addEventListener('change', e => {
      autoRotate = e.target.checked;
    });

    document.getElementById('speed-slider').addEventListener('input', e => {
      speed = e.target.value / 100 * 1.0;
    });

    document.getElementById('glow-slider').addEventListener('input', e => {
      glowIntensity = e.target.value / 100;
      updateGlowIntensity();
    });

    document.getElementById('reset-camera').addEventListener('click', () => {
      cameraTheta = 0;
      cameraPhi = Math.PI / 3;
      cameraRadius = 28;
      selectedStar = null;
      document.getElementById('star-info').classList.remove('visible');
    });

    document.getElementById('star-info-close').addEventListener('click', () => {
      document.getElementById('star-info').classList.remove('visible');
      selectedStar = null;
    });

    document.getElementById('controls-toggle').addEventListener('click', () => {
      const body = document.getElementById('controls-body');
      const btn = document.getElementById('controls-toggle');
      const hidden = body.style.display === 'none';
      body.style.display = hidden ? '' : 'none';
      btn.textContent = hidden ? '−' : '+';
    });

    // Enhancement 1: Radar toggle
    const radarToggle = document.getElementById('show-radar');
    if (radarToggle) radarToggle.addEventListener('change', e => { showRadar = e.target.checked; });

    // Enhancement 4: Connection web toggle
    const connToggle = document.getElementById('show-connections');
    if (connToggle) connToggle.addEventListener('change', e => { showConnections = e.target.checked; });

    // Enhancement 5: Tour button
    const tourBtn = document.getElementById('tour-btn');
    if (tourBtn) {
      tourBtn.addEventListener('click', () => {
        if (tourMode) { stopCinematicTour(); }
        else { startCinematicTour(); }
      });
    }
  }

  function updateStarVisibility() {
    Object.values(stars).forEach(starObj => {
      const company = starObj.userData.company;
      starObj.visible = activeCategories.has(company.category);
    });
  }

  function updateGlowIntensity() {
    Object.values(stars).forEach(starObj => {
      const sprite = starObj.userData.glowSprite;
      if (sprite) sprite.material.opacity = 0.4 + glowIntensity * 0.6;
    });
  }

  function onMouseMove(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    if (isDragging) {
      const dx = e.clientX - lastMouse.x;
      const dy = e.clientY - lastMouse.y;
      cameraTheta -= dx * 0.005;
      cameraPhi = Math.max(0.1, Math.min(Math.PI / 2, cameraPhi + dy * 0.005));
      lastMouse = { x: e.clientX, y: e.clientY };
      updateCameraPosition();
      return;
    }

    checkHover();

    const tooltip = document.getElementById('galaxy-tooltip');
    if (hoveredStar) {
      tooltip.style.left = e.clientX + 15 + 'px';
      tooltip.style.top = e.clientY - 15 + 'px';
      tooltip.classList.add('visible');
    } else {
      tooltip.classList.remove('visible');
    }
  }

  function checkHover() {
    raycaster.setFromCamera(mouse, camera);
    const meshes = [];
    Object.values(stars).forEach(starObj => {
      if (!starObj.visible) return;
      starObj.children.forEach(child => {
        if (child.userData.isStar) meshes.push(child);
      });
    });

    const intersects = raycaster.intersectObjects(meshes);
    if (intersects.length > 0) {
      const company = intersects[0].object.userData;
      if (company && company.name) {
        hoveredStar = company;
        document.getElementById('tooltip-name').textContent = company.name;
        document.getElementById('tooltip-type').textContent = getCategoryLabel(company.category);
        document.body.style.cursor = 'pointer';
      }
    } else {
      hoveredStar = null;
      document.body.style.cursor = '';
    }
  }

  function onCanvasClick() {
    if (hoveredStar) {
      selectedStar = hoveredStar;
      showStarInfo(hoveredStar);
      zoomToStar(hoveredStar.id);
    }
  }

  function showStarInfo(company) {
    document.getElementById('info-name').textContent = company.name;
    document.getElementById('info-category').textContent = getCategoryLabel(company.category);
    document.getElementById('info-market-share').textContent = company.metrics?.marketPosition || '—';
    document.getElementById('info-strength').textContent = company.metrics?.strengthScore || '—';
    document.getElementById('info-threat').textContent = company.metrics?.threatLevel || '—';
    document.getElementById('info-reach').textContent = company.metrics?.reach || '—';
    document.getElementById('info-description').textContent = company.description || '';

    // Color-code threat
    const threatEl = document.getElementById('info-threat');
    threatEl.className = 'metric-value threat-' + (company.metrics?.threatLevel || '').toLowerCase();

    // Capability bars
    const caps = company.capabilities || {};
    setBar('bar-programmatic', caps.programmatic || 0);
    setBar('bar-geofencing', caps.geofencing || 0);
    setBar('bar-seo', caps.seo || 0);
    setBar('bar-brand', caps.brand || 0);

    // Icon
    const icons = { focus: '🎯', direct: '⚔️', regional: '🏙️', platform: '🖥️', national: '🏢', dominant: '🌐' };
    document.getElementById('info-icon').textContent = icons[company.category] || '⭐';

    document.getElementById('star-info').classList.add('visible');
  }

  function setBar(id, value) {
    const el = document.getElementById(id);
    if (el) {
      el.style.width = value + '%';
      el.style.background = value > 80 ? '#EB1C24' : value > 60 ? '#ffd700' : value > 40 ? '#ff6b35' : '#ef4444';
    }
  }

  function zoomToStar(id) {
    const starObj = stars[id];
    if (!starObj) return;
    // Smoothly adjust camera angle toward star
    const p = starObj.position;
    const targetTheta = Math.atan2(p.x, p.z);
    cameraTheta = targetTheta + 0.5;
    cameraRadius = Math.max(15, starObj.userData.orbitRadius * 1.8);
    cameraPhi = Math.PI / 4;
    updateCameraPosition();
  }

  function onMouseDown(e) {
    isDragging = true;
    lastMouse = { x: e.clientX, y: e.clientY };
  }

  function onMouseUp() {
    isDragging = false;
  }

  function onWheel(e) {
    cameraRadius = Math.max(5, Math.min(60, cameraRadius + e.deltaY * 0.02));
    updateCameraPosition();
  }

  function onTouchStart(e) {
    if (e.touches.length === 1) {
      isDragging = true;
      lastMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  }

  function onTouchMove(e) {
    if (e.touches.length === 1 && isDragging) {
      const dx = e.touches[0].clientX - lastMouse.x;
      const dy = e.touches[0].clientY - lastMouse.y;
      cameraTheta -= dx * 0.005;
      cameraPhi = Math.max(0.1, Math.min(Math.PI / 2, cameraPhi + dy * 0.005));
      lastMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      updateCameraPosition();
      e.preventDefault();
    }
  }

  function updateCameraPosition() {
    camera.position.x = cameraRadius * Math.sin(cameraPhi) * Math.sin(cameraTheta);
    camera.position.y = cameraRadius * Math.cos(cameraPhi);
    camera.position.z = cameraRadius * Math.sin(cameraPhi) * Math.cos(cameraTheta);
    camera.lookAt(0, 0, 0);
  }

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  function getCategoryLabel(cat) {
    const labels = {
      focus: 'Focus Company',
      direct: 'Direct Competitor',
      regional: 'Regional Agency',
      platform: 'Ad Platform',
      national: 'National Agency',
      dominant: 'Dominant Platform',
    };
    return labels[cat] || cat;
  }

  function animate() {
    animationId = requestAnimationFrame(animate);
    const delta = clock.getDelta();
    const time = clock.getElapsedTime();

    // Auto-rotate camera
    if (autoRotate && !isDragging && !tourMode) {
      cameraTheta += delta * 0.02 * speed;
      updateCameraPosition();
    }

    // Orbit animation for company stars
    Object.values(stars).forEach(starObj => {
      const r = starObj.userData.orbitRadius;
      const spd = starObj.userData.orbitSpeed;
      if (r > 0) {
        starObj.userData.orbitAngle += delta * spd * speed * 0.5;
        const a = starObj.userData.orbitAngle;
        starObj.position.x = Math.cos(a) * r;
        starObj.position.z = Math.sin(a) * r;
      }

      // Pulse glow
      const glowSprite = starObj.userData.glowSprite;
      if (glowSprite) {
        const pulse = 0.7 + Math.sin(time * 1.5 + r) * 0.15 * glowIntensity;
        glowSprite.material.opacity = pulse;
      }

      // Label visibility
      starObj.children.forEach(child => {
        if (child.userData.isLabel) {
          child.visible = showLabels;
        }
      });
    });

    // Pulse SpecTarget ring
    const focusStar = stars['spectarget'];
    if (focusStar && focusStar.userData.pulseRing) {
      focusStar.userData.pulseRing.material.opacity = 0.4 + Math.sin(time * 3) * 0.35;
      const rs = 1 + Math.sin(time * 2) * 0.08;
      focusStar.userData.pulseRing.scale.set(rs, rs, 1);
    }

    // --- Enhancement 1: Radar sweep rotation ---
    if (radarGroup) {
      radarGroup.visible = showRadar;
      if (showRadar) {
        radarAngle += delta * speed * 0.6;
        radarGroup.children.forEach((line, i) => {
          line.rotation.y = radarAngle - i * 0.14;
        });
      }
    }

    // --- Enhancement 2: Sonar pulse rings ---
    sonarTimer += delta;
    if (sonarTimer >= SONAR_INTERVAL) {
      sonarTimer = 0;
      createSonarRing();
    }
    sonarRings = sonarRings.filter(ring => {
      ring.userData.age += delta;
      const progress = ring.userData.age / ring.userData.maxAge;
      if (progress >= 1) { scene.remove(ring); return false; }
      const r = progress * 24;
      ring.scale.setScalar(r + 0.1);
      ring.material.opacity = (1 - progress) * 0.7;
      return true;
    });

    // --- Enhancement 4: Connection web update ---
    updateConnectionLines();

    // --- Enhancement 5: Cinematic tour ---
    if (tourMode) {
      tourTimer += delta;
      if (tourTimer >= TOUR_DWELL) {
        tourTimer = 0;
        tourIndex = (tourIndex + 1) % tourQueue.length;
        const id = tourQueue[tourIndex];
        const company = ALL_COMPANIES.find(c => c.id === id);
        if (company) { showStarInfo(company); zoomToStar(id); }
      }
    }

    renderer.render(scene, camera);
  }

  // Public API
  window.galaxyAPI = {
    zoomToStar,
    showStarInfo,
    galaxySearch,
    startCinematicTour,
    stopCinematicTour,
    selectCompany: (id) => {
      const company = ALL_COMPANIES.find(c => c.id === id);
      if (company) {
        selectedStar = company;
        showStarInfo(company);
        zoomToStar(id);
      }
    }
  };

  // Global helpers for button handlers
  window.openIntelligence = () => { window.location.href = 'intelligence.html'; };
  window.openStrategy = () => { window.location.href = 'strategy.html'; };

  // Init when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
