/* ==========================================================================
   AURA COFFEE - Hero 3D Three.js WebGL Engine
   ========================================================================== */

(function() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  // Scene Setup
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x090705, 0.04);

  // Camera
  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.set(0, 3.5, 7.5);

  // Renderer
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  // Lighting
  const ambientLight = new THREE.AmbientLight(0x2a1c12, 1.8);
  scene.add(ambientLight);

  // Main Warm Coffee Glow Light
  const mainSpotLight = new THREE.SpotLight(0xffb703, 3.5);
  mainSpotLight.position.set(3, 8, 5);
  mainSpotLight.angle = Math.PI / 4;
  mainSpotLight.penumbra = 0.8;
  mainSpotLight.castShadow = true;
  mainSpotLight.shadow.mapSize.width = 1024;
  mainSpotLight.shadow.mapSize.height = 1024;
  scene.add(mainSpotLight);

  // Rim Highlight Light
  const rimLight = new THREE.DirectionalLight(0xe9edc9, 1.2);
  rimLight.position.set(-5, 4, -4);
  scene.add(rimLight);

  // Point Light for Coffee Crema Glow
  const cremaLight = new THREE.PointLight(0xf4a261, 2, 4);
  cremaLight.position.set(0, 1.5, 0);
  scene.add(cremaLight);

  // --------------------------------------------------------------------------
  // Procedural Latte Art Canvas Texture
  // --------------------------------------------------------------------------
  function createLatteArtTexture() {
    const artCanvas = document.createElement('canvas');
    artCanvas.width = 512;
    artCanvas.height = 512;
    const ctx = artCanvas.getContext('2d');

    // Base Rich Espresso Crema
    const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 256);
    grad.addColorStop(0, '#7a431d');
    grad.addColorStop(0.5, '#4a2810');
    grad.addColorStop(1, '#241206');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Creamy Swirls (Rosetta Latte Art Pattern)
    ctx.strokeStyle = '#faedcd';
    ctx.fillStyle = '#faedcd';
    ctx.shadowColor = 'rgba(74, 40, 16, 0.5)';
    ctx.shadowBlur = 8;

    // Draw central heart / leaf
    ctx.beginPath();
    ctx.arc(256, 230, 70, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      const y = 250 + i * 22;
      const rx = 80 - i * 8;
      const ry = 25 - i * 2;
      ctx.ellipse(256, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stem line
    ctx.beginPath();
    ctx.moveTo(256, 150);
    ctx.lineTo(256, 400);
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#faedcd';
    ctx.stroke();

    const texture = new THREE.CanvasTexture(artCanvas);
    return texture;
  }

  // --------------------------------------------------------------------------
  // 3D Coffee Cup & Saucer Group
  // --------------------------------------------------------------------------
  const cupGroup = new THREE.Group();
  scene.add(cupGroup);

  // Cup Lathe Geometry
  const points = [];
  points.push(new THREE.Vector2(0, 0));
  points.push(new THREE.Vector2(1.2, 0));
  points.push(new THREE.Vector2(1.6, 0.4));
  points.push(new THREE.Vector2(1.8, 1.8));
  points.push(new THREE.Vector2(1.75, 2.0));
  points.push(new THREE.Vector2(1.6, 2.0));
  points.push(new THREE.Vector2(1.5, 0.4));
  points.push(new THREE.Vector2(0, 0.3));

  const cupGeometry = new THREE.LatheGeometry(points, 48);
  const ceramicMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x140f0c,
    roughness: 0.15,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    reflectivity: 0.9
  });

  const cupMesh = new THREE.Mesh(cupGeometry, ceramicMaterial);
  cupMesh.castShadow = true;
  cupMesh.receiveShadow = true;
  cupGroup.add(cupMesh);

  // Cup Handle
  const handleGeometry = new THREE.TorusGeometry(0.7, 0.16, 16, 32, Math.PI * 1.1);
  const handleMesh = new THREE.Mesh(handleGeometry, ceramicMaterial);
  handleMesh.position.set(1.8, 1.1, 0);
  handleMesh.rotation.z = -Math.PI / 4;
  handleMesh.castShadow = true;
  cupGroup.add(handleMesh);

  // Coffee Liquid Surface
  const liquidGeometry = new THREE.CircleGeometry(1.65, 48);
  const latteArtTexture = createLatteArtTexture();
  const liquidMaterial = new THREE.MeshStandardMaterial({
    map: latteArtTexture,
    roughness: 0.35,
    metalness: 0.1
  });
  const liquidMesh = new THREE.Mesh(liquidGeometry, liquidMaterial);
  liquidMesh.rotation.x = -Math.PI / 2;
  liquidMesh.position.y = 1.75;
  cupGroup.add(liquidMesh);

  // Saucer Plate
  const saucerPoints = [];
  saucerPoints.push(new THREE.Vector2(0, -0.1));
  saucerPoints.push(new THREE.Vector2(2.8, -0.1));
  saucerPoints.push(new THREE.Vector2(3.0, 0.2));
  saucerPoints.push(new THREE.Vector2(2.8, 0.2));
  saucerPoints.push(new THREE.Vector2(0, 0.0));

  const saucerGeometry = new THREE.LatheGeometry(saucerPoints, 48);
  const saucerMesh = new THREE.Mesh(saucerGeometry, ceramicMaterial);
  saucerMesh.position.y = 0;
  saucerMesh.castShadow = true;
  saucerMesh.receiveShadow = true;
  cupGroup.add(saucerMesh);

  // Metallic Spoon
  const spoonGroup = new THREE.Group();
  const spoonHeadGeo = new THREE.SphereGeometry(0.35, 16, 16);
  spoonHeadGeo.scale(1, 0.3, 1.5);
  const spoonMat = new THREE.MeshStandardMaterial({
    color: 0xd4a373,
    metalness: 0.9,
    roughness: 0.2
  });
  const spoonHead = new THREE.Mesh(spoonHeadGeo, spoonMat);
  spoonHead.position.set(0.6, 1.6, 0.6);

  const spoonHandleGeo = new THREE.CylinderGeometry(0.04, 0.04, 2.5);
  const spoonHandle = new THREE.Mesh(spoonHandleGeo, spoonMat);
  spoonHandle.position.set(1.2, 2.4, 1.2);
  spoonHandle.rotation.x = Math.PI / 5;
  spoonHandle.rotation.z = -Math.PI / 6;

  spoonGroup.add(spoonHead);
  spoonGroup.add(spoonHandle);
  cupGroup.add(spoonGroup);

  // Position whole cup slightly down
  cupGroup.position.set(0, -0.5, 0);

  // --------------------------------------------------------------------------
  // Rising Steam Particle Engine
  // --------------------------------------------------------------------------
  const steamParticleCount = 100;
  const steamGeometry = new THREE.BufferGeometry();
  const steamPositions = new Float32Array(steamParticleCount * 3);
  const steamScales = new Float32Array(steamParticleCount);
  const steamAlphas = new Float32Array(steamParticleCount);
  const steamVelocities = [];

  for (let i = 0; i < steamParticleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.random() * 1.2;
    steamPositions[i * 3] = Math.cos(angle) * radius;
    steamPositions[i * 3 + 1] = 1.8 + Math.random() * 2.5;
    steamPositions[i * 3 + 2] = Math.sin(angle) * radius;

    steamScales[i] = 0.2 + Math.random() * 0.4;
    steamAlphas[i] = Math.random() * 0.5;

    steamVelocities.push({
      x: (Math.random() - 0.5) * 0.008,
      y: 0.012 + Math.random() * 0.015,
      z: (Math.random() - 0.5) * 0.008
    });
  }

  steamGeometry.setAttribute('position', new THREE.BufferAttribute(steamPositions, 3));

  // Steam Material (Glowing Soft Puff)
  const steamCanvas = document.createElement('canvas');
  steamCanvas.width = 64;
  steamCanvas.height = 64;
  const sCtx = steamCanvas.getContext('2d');
  const sGrad = sCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
  sGrad.addColorStop(0, 'rgba(254, 250, 224, 0.4)');
  sGrad.addColorStop(0.5, 'rgba(212, 163, 115, 0.15)');
  sGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 64, 64);
  const steamTexture = new THREE.CanvasTexture(steamCanvas);

  const steamMaterial = new THREE.PointsMaterial({
    size: 0.6,
    map: steamTexture,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const steamPoints = new THREE.Points(steamGeometry, steamMaterial);
  cupGroup.add(steamPoints);

  // --------------------------------------------------------------------------
  // Floating 3D Coffee Beans Field
  // --------------------------------------------------------------------------
  const beanGroup = new THREE.Group();
  scene.add(beanGroup);

  function createSingleBeanMesh() {
    const beanGeo = new THREE.SphereGeometry(0.22, 16, 16);
    beanGeo.scale(1, 0.65, 1.4); // Ellipsoid shape

    const beanMat = new THREE.MeshStandardMaterial({
      color: 0x4a2c11,
      roughness: 0.5,
      metalness: 0.1
    });

    const bean = new THREE.Mesh(beanGeo, beanMat);
    bean.castShadow = true;
    return bean;
  }

  const beansCount = 45;
  const beanData = [];

  for (let i = 0; i < beansCount; i++) {
    const bean = createSingleBeanMesh();
    const radius = 3.5 + Math.random() * 4.5;
    const theta = Math.random() * Math.PI * 2;
    const phi = (Math.random() - 0.5) * Math.PI * 0.8;

    bean.position.x = radius * Math.sin(theta) * Math.cos(phi);
    bean.position.y = radius * Math.sin(phi) + 1;
    bean.position.z = radius * Math.cos(theta) * Math.cos(phi);

    bean.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );

    const scale = 0.7 + Math.random() * 0.6;
    bean.scale.set(scale, scale, scale);

    beanGroup.add(bean);

    beanData.push({
      mesh: bean,
      rotSpeedX: (Math.random() - 0.5) * 0.02,
      rotSpeedY: (Math.random() - 0.5) * 0.02,
      floatSpeed: 0.005 + Math.random() * 0.01,
      initialY: bean.position.y,
      offset: Math.random() * Math.PI * 2
    });
  }

  // --------------------------------------------------------------------------
  // Interactive Controls & Controls Panel Events
  // --------------------------------------------------------------------------
  let mouseX = 0;
  let mouseY = 0;
  let targetRotationX = 0;
  let targetRotationY = 0;
  let autoSpin = false;
  let steamActive = true;

  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // UI Control Buttons
  const btnFront = document.getElementById('btn-cam-front');
  const btnTop = document.getElementById('btn-cam-top');
  const btnSpin = document.getElementById('btn-spin-cup');
  const btnSteam = document.getElementById('btn-steam-toggle');

  if (btnFront) {
    btnFront.addEventListener('click', () => {
      gsap.to(camera.position, { x: 0, y: 3.5, z: 7.5, duration: 1.2, ease: 'power2.out' });
      setActiveBtn(btnFront);
    });
  }

  if (btnTop) {
    btnTop.addEventListener('click', () => {
      gsap.to(camera.position, { x: 0, y: 8, z: 0.5, duration: 1.2, ease: 'power2.out' });
      setActiveBtn(btnTop);
    });
  }

  if (btnSpin) {
    btnSpin.addEventListener('click', () => {
      autoSpin = !autoSpin;
      btnSpin.classList.toggle('active', autoSpin);
    });
  }

  if (btnSteam) {
    btnSteam.addEventListener('click', () => {
      steamActive = !steamActive;
      steamPoints.visible = steamActive;
      btnSteam.classList.toggle('active', steamActive);
    });
  }

  function setActiveBtn(target) {
    [btnFront, btnTop].forEach(b => b && b.classList.remove('active'));
    if (target) target.classList.add('active');
  }

  // Window Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // --------------------------------------------------------------------------
  // Animation Loop
  // --------------------------------------------------------------------------
  let clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();

    // Rotate Cup with Mouse / AutoSpin
    if (autoSpin) {
      cupGroup.rotation.y += 0.01;
    } else {
      targetRotationY = mouseX * 0.4;
      targetRotationX = mouseY * 0.2;
      cupGroup.rotation.y += (targetRotationY - cupGroup.rotation.y) * 0.05;
      cupGroup.rotation.x += (targetRotationX - cupGroup.rotation.x) * 0.05;
    }

    // Animate Floating Coffee Beans
    beanData.forEach((b) => {
      b.mesh.rotation.x += b.rotSpeedX;
      b.mesh.rotation.y += b.rotSpeedY;
      b.mesh.position.y = b.initialY + Math.sin(elapsedTime * 1.5 + b.offset) * 0.25;
    });

    beanGroup.rotation.y = elapsedTime * 0.03;

    // Animate Steam Particles
    if (steamActive) {
      const positions = steamGeometry.attributes.position.array;
      for (let i = 0; i < steamParticleCount; i++) {
        positions[i * 3] += steamVelocities[i].x;
        positions[i * 3 + 1] += steamVelocities[i].y;
        positions[i * 3 + 2] += steamVelocities[i].z;

        // Reset particle when it floats up high
        if (positions[i * 3 + 1] > 4.5) {
          const angle = Math.random() * Math.PI * 2;
          const radius = Math.random() * 1.2;
          positions[i * 3] = Math.cos(angle) * radius;
          positions[i * 3 + 1] = 1.75;
          positions[i * 3 + 2] = Math.sin(angle) * radius;
        }
      }
      steamGeometry.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
  }

  animate();
})();
