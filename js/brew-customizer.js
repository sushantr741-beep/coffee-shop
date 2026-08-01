/* ==========================================================================
   AURA COFFEE - 3D Brew Lab / Drink Customizer Engine
   ========================================================================== */

(function() {
  const brewCanvas = document.getElementById('brew-canvas');
  if (!brewCanvas) return;

  // Scene & Camera Setup
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, brewCanvas.clientWidth / brewCanvas.clientHeight, 0.1, 100);
  camera.position.set(0, 2.5, 5.5);

  const renderer = new THREE.WebGLRenderer({
    canvas: brewCanvas,
    antialias: true,
    alpha: true
  });
  renderer.setSize(brewCanvas.clientWidth, brewCanvas.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
  scene.add(ambientLight);

  const spotLight = new THREE.SpotLight(0xf4a261, 2.5);
  spotLight.position.set(3, 6, 4);
  scene.add(spotLight);

  const backLight = new THREE.DirectionalLight(0xd4a373, 1.5);
  backLight.position.set(-3, 3, -3);
  scene.add(backLight);

  // --------------------------------------------------------------------------
  // Glass Cup Mesh
  // --------------------------------------------------------------------------
  const cupGroup = new THREE.Group();
  scene.add(cupGroup);

  // Transparent Glass Tumbler
  const glassGeometry = new THREE.CylinderGeometry(1.2, 0.9, 3.2, 32, 1, true);
  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.35,
    roughness: 0.05,
    metalness: 0.1,
    transmission: 0.9,
    ior: 1.5,
    side: THREE.DoubleSide
  });

  const glassMesh = new THREE.Mesh(glassGeometry, glassMaterial);
  cupGroup.add(glassMesh);

  // Glass Bottom Plate
  const bottomGeo = new THREE.CylinderGeometry(0.9, 0.9, 0.2, 32);
  const bottomMesh = new THREE.Mesh(bottomGeo, glassMaterial);
  bottomMesh.position.y = -1.5;
  cupGroup.add(bottomMesh);

  // --------------------------------------------------------------------------
  // Dynamic Liquid Layers Inside Glass
  // --------------------------------------------------------------------------
  const maxCupHeight = 2.8;
  const bottomY = -1.4;

  // 1. Syrup Layer (Bottom)
  const syrupMat = new THREE.MeshStandardMaterial({
    color: 0xd4a373,
    roughness: 0.2,
    transparent: true,
    opacity: 0.95
  });
  const syrupMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.9, 0.4, 32), syrupMat);
  syrupMesh.position.y = bottomY + 0.2;
  cupGroup.add(syrupMesh);

  // 2. Espresso Layer
  const espressoMat = new THREE.MeshStandardMaterial({
    color: 0x3d1e0b,
    roughness: 0.3,
    transparent: true,
    opacity: 0.95
  });
  const espressoMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.93, 0.8, 32), espressoMat);
  espressoMesh.position.y = bottomY + 0.8;
  cupGroup.add(espressoMesh);

  // 3. Steamed Milk Layer
  const milkMat = new THREE.MeshStandardMaterial({
    color: 0xfefae0,
    roughness: 0.4,
    transparent: true,
    opacity: 0.92
  });
  const milkMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.03, 1.2, 32), milkMat);
  milkMesh.position.y = bottomY + 1.8;
  cupGroup.add(milkMesh);

  // 4. Microfoam Top Layer
  const foamMat = new THREE.MeshStandardMaterial({
    color: 0xfffdf5,
    roughness: 0.8
  });
  const foamMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.13, 0.3, 32), foamMat);
  foamMesh.position.y = bottomY + 2.5;
  cupGroup.add(foamMesh);

  // --------------------------------------------------------------------------
  // UI Controls Listener & State Calculator
  // --------------------------------------------------------------------------
  let currentEspressoShots = 2;
  let currentMilkPercent = 60;
  let currentFoamPercent = 25;
  let currentFlavor = 'Caramel';

  const flavorColors = {
    'Caramel': 0xd4a373,
    'Vanilla': 0xfaedcd,
    'Hazelnut': 0x9c663b,
    'DarkChoco': 0x2b1404
  };

  const slideEspresso = document.getElementById('slide-espresso');
  const slideMilk = document.getElementById('slide-milk');
  const slideFoam = document.getElementById('slide-foam');
  
  const valEspresso = document.getElementById('val-espresso');
  const valMilk = document.getElementById('val-milk');
  const valFoam = document.getElementById('val-foam');

  const priceDisplay = document.getElementById('brew-price-display');
  const metaDisplay = document.getElementById('brew-meta-display');

  function update3DLayers() {
    // Height computations
    const espressoH = currentEspressoShots * 0.35;
    const milkH = (currentMilkPercent / 100) * 1.5;
    const foamH = (currentFoamPercent / 100) * 0.6;
    const syrupH = 0.3;

    // Animate mesh heights with GSAP
    gsap.to(syrupMesh.scale, { y: syrupH, duration: 0.4 });
    gsap.to(espressoMesh.scale, { y: espressoH, duration: 0.4 });
    gsap.to(milkMesh.scale, { y: milkH, duration: 0.4 });
    gsap.to(foamMesh.scale, { y: foamH, duration: 0.4 });

    // Recalculate Y positions
    let currentY = bottomY + syrupH * 0.2;
    syrupMesh.position.y = currentY;

    currentY += (syrupH * 0.2 + espressoH * 0.4);
    espressoMesh.position.y = currentY;

    currentY += (espressoH * 0.4 + milkH * 0.5);
    milkMesh.position.y = currentY;

    currentY += (milkH * 0.5 + foamH * 0.5);
    foamMesh.position.y = currentY;

    // Syrup color
    syrupMat.color.setHex(flavorColors[currentFlavor] || 0xd4a373);

    // Calculate Price & Nutrition
    const basePrice = 4.00;
    const shotCost = (currentEspressoShots - 1) * 1.25;
    const flavorCost = currentFlavor !== 'None' ? 0.75 : 0.00;
    const totalPrice = (basePrice + shotCost + flavorCost).toFixed(2);

    const calories = 80 + (currentMilkPercent * 1.8) + (currentFlavor !== 'None' ? 40 : 0);
    const caffeine = currentEspressoShots * 75;

    if (priceDisplay) priceDisplay.textContent = `$${totalPrice}`;
    if (metaDisplay) metaDisplay.textContent = `${Math.round(calories)} kcal • ${caffeine} mg Caffeine`;

    window.currentCustomBrew = {
      name: `Custom 3D ${currentFlavor} Latte`,
      shots: currentEspressoShots,
      flavor: currentFlavor,
      price: parseFloat(totalPrice),
      image: 'assets/images/caramel-macchiato.jpg'
    };
  }

  // Event Listeners for Sliders
  if (slideEspresso) {
    slideEspresso.addEventListener('input', (e) => {
      currentEspressoShots = parseInt(e.target.value);
      if (valEspresso) valEspresso.textContent = `${currentEspressoShots} Shot${currentEspressoShots > 1 ? 's' : ''}`;
      update3DLayers();
    });
  }

  if (slideMilk) {
    slideMilk.addEventListener('input', (e) => {
      currentMilkPercent = parseInt(e.target.value);
      if (valMilk) valMilk.textContent = `${currentMilkPercent}%`;
      update3DLayers();
    });
  }

  if (slideFoam) {
    slideFoam.addEventListener('input', (e) => {
      currentFoamPercent = parseInt(e.target.value);
      if (valFoam) valFoam.textContent = `${currentFoamPercent}%`;
      update3DLayers();
    });
  }

  // Flavor Chips
  const flavorChips = document.querySelectorAll('.chip-btn');
  flavorChips.forEach(chip => {
    chip.addEventListener('click', () => {
      flavorChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentFlavor = chip.dataset.flavor;
      update3DLayers();
    });
  });

  // Window Resize
  window.addEventListener('resize', () => {
    if (!brewCanvas) return;
    camera.aspect = brewCanvas.clientWidth / brewCanvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(brewCanvas.clientWidth, brewCanvas.clientHeight);
  });

  // Animation Loop
  function animate() {
    requestAnimationFrame(animate);
    cupGroup.rotation.y += 0.008;
    renderer.render(scene, camera);
  }

  update3DLayers();
  animate();
})();
