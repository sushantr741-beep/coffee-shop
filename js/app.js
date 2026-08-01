/* ==========================================================================
   AURA COFFEE - Main Application Logic & Interactive Features
   ========================================================================== */

(function() {
  // --------------------------------------------------------------------------
  // Menu Data Collection
  // --------------------------------------------------------------------------
  const menuItems = [
    {
      id: 'item-1',
      name: 'Artisan Caramel Macchiato',
      category: 'espresso',
      price: 6.50,
      badge: 'Best Seller',
      desc: 'Layered Ethiopian double espresso with steamed oat milk, topped with handcrafted golden caramel drizzle.',
      image: 'assets/images/caramel-macchiato.jpg',
      meta: '🔥 180 kcal • Double Shot'
    },
    {
      id: 'item-2',
      name: 'Velvet Nitro Cold Brew',
      category: 'cold',
      price: 6.25,
      badge: 'Signature 3D',
      desc: 'Infused with nitrogen for a smooth, cascading velvet head foam. Steeped 24 hours in cold spring water.',
      image: 'assets/images/nitro-cold-brew.jpg',
      meta: '⚡ 220mg Caffeine • Zero Sugar'
    },
    {
      id: 'item-3',
      name: 'Iced Uji Matcha Espresso',
      category: 'teas',
      price: 6.75,
      badge: 'Organic',
      desc: 'Ceremonial grade Japanese matcha layered with cold whole milk and a float of single-origin ristretto.',
      image: 'assets/images/matcha-latte.jpg',
      meta: '🌿 Ceremonial Grade • Antioxidants'
    },
    {
      id: 'item-4',
      name: 'Toasted Almond Croissant',
      category: 'bakery',
      price: 5.75,
      badge: 'Fresh Baked',
      desc: 'Flaky 81-layer French butter croissant filled with almond frangipane and dusted with powdered sugar.',
      image: 'assets/images/artisanal-croissant.jpg',
      meta: '🥐 Baked Daily at 6:00 AM'
    },
    {
      id: 'item-5',
      name: 'Cardamom Cinnamon Latte',
      category: 'espresso',
      price: 6.00,
      badge: 'Seasonal',
      desc: 'Espresso infused with freshly ground cardamom pods, organic Sri Lankan cinnamon, and maple syrup.',
      image: 'assets/images/caramel-macchiato.jpg',
      meta: '✨ Warm Spices • Comforting'
    },
    {
      id: 'item-6',
      name: 'Vanilla Bean Cold Foam Brew',
      category: 'cold',
      price: 5.95,
      badge: 'Popular',
      desc: 'Cold brew topped with dense Madagascar vanilla sweet cream foam and gold chocolate flakes.',
      image: 'assets/images/nitro-cold-brew.jpg',
      meta: '🍦 Creamy & Bold'
    }
  ];

  // --------------------------------------------------------------------------
  // Render Menu Grid & 3D Card Tilt Effect
  // --------------------------------------------------------------------------
  const menuContainer = document.getElementById('menu-cards-container');
  const tabButtons = document.querySelectorAll('.tab-btn');

  function renderMenu(filterCategory = 'all') {
    if (!menuContainer) return;
    menuContainer.innerHTML = '';

    const filtered = filterCategory === 'all' 
      ? menuItems 
      : menuItems.filter(item => item.category === filterCategory);

    filtered.forEach(item => {
      const card = document.createElement('div');
      card.className = 'menu-card';
      card.dataset.id = item.id;

      card.innerHTML = `
        <div class="card-img-wrapper">
          <img src="${item.image}" alt="${item.name}" class="card-img" loading="lazy">
          <span class="card-badge">${item.badge}</span>
        </div>
        <div class="card-content">
          <div class="card-header-row">
            <h3 class="card-title">${item.name}</h3>
            <span class="card-price">$${item.price.toFixed(2)}</span>
          </div>
          <p class="card-desc">${item.desc}</p>
          <div class="card-footer">
            <span class="meta-tag"><i data-lucide="info" style="width: 12px;"></i> ${item.meta}</span>
            <button class="btn-primary add-to-cart-btn" data-id="${item.id}" style="padding: 0.5rem 1.2rem; font-size: 0.85rem;">
              <i data-lucide="plus" style="width: 14px;"></i> Add
            </button>
          </div>
        </div>
      `;

      // Add 3D Tilt Effect
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -10;
        const rotateY = ((x - centerX) / centerX) * 10;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
      });

      menuContainer.appendChild(card);
    });

    if (window.lucide) lucide.createIcons();

    // Attach Add to Cart Listeners
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        const product = menuItems.find(p => p.id === id);
        if (product) addToCart(product);
      });
    });
  }

  // Filter Tabs Event Listeners
  tabButtons.forEach(tab => {
    tab.addEventListener('click', () => {
      tabButtons.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderMenu(tab.dataset.category);
    });
  });

  renderMenu();

  // --------------------------------------------------------------------------
  // Shopping Cart Logic & Slide-over Drawer
  // --------------------------------------------------------------------------
  let cart = [];

  const cartBtn = document.getElementById('cart-btn');
  const closeCartBtn = document.getElementById('close-cart-btn');
  const cartBackdrop = document.getElementById('cart-drawer-backdrop');
  const cartItemsBody = document.getElementById('cart-items-body');
  const cartCountEl = document.getElementById('cart-count');
  const cartSubtotalEl = document.getElementById('cart-subtotal');
  const cartTipEl = document.getElementById('cart-tip');
  const cartTotalEl = document.getElementById('cart-total');
  const checkoutBtn = document.getElementById('checkout-btn');

  function toggleCart(open) {
    if (cartBackdrop) {
      if (open) cartBackdrop.classList.add('open');
      else cartBackdrop.classList.remove('open');
    }
  }

  if (cartBtn) cartBtn.addEventListener('click', () => toggleCart(true));
  if (closeCartBtn) closeCartBtn.addEventListener('click', () => toggleCart(false));
  if (cartBackdrop) {
    cartBackdrop.addEventListener('click', (e) => {
      if (e.target === cartBackdrop) toggleCart(false);
    });
  }

  function addToCart(item) {
    const existing = cart.find(i => i.id === item.id || (i.name === item.name && item.shots));
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ ...item, quantity: 1 });
    }
    updateCartUI();
    toggleCart(true);
  }

  // Add Custom 3D Brew to Cart
  const addCustomBrewBtn = document.getElementById('btn-add-custom-brew');
  if (addCustomBrewBtn) {
    addCustomBrewBtn.addEventListener('click', () => {
      if (window.currentCustomBrew) {
        addToCart({
          id: 'custom-' + Date.now(),
          ...window.currentCustomBrew
        });
      }
    });
  }

  function updateCartUI() {
    if (!cartItemsBody) return;

    if (cart.length === 0) {
      cartItemsBody.innerHTML = `
        <div style="text-align: center; color: var(--text-muted); padding: 3rem 1rem;">
          <i data-lucide="shopping-bag" style="width: 48px; height: 48px; margin-bottom: 1rem; opacity: 0.4;"></i>
          <p>Your 3D coffee cart is empty.</p>
          <a href="#menu" onclick="document.getElementById('cart-drawer-backdrop').classList.remove('open')" class="btn-secondary" style="margin-top: 1rem; padding: 0.5rem 1.2rem; font-size: 0.85rem;">Browse Menu</a>
        </div>
      `;
    } else {
      cartItemsBody.innerHTML = cart.map(item => `
        <div class="cart-item-row">
          <img src="${item.image || 'assets/images/caramel-macchiato.jpg'}" alt="${item.name}" class="cart-item-img">
          <div class="cart-item-details">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
          </div>
          <div class="quantity-controls">
            <button class="qty-btn" onclick="window.changeCartQty('${item.id}', -1)">-</button>
            <span style="font-size: 0.85rem; font-weight: 700;">${item.quantity}</span>
            <button class="qty-btn" onclick="window.changeCartQty('${item.id}', 1)">+</button>
          </div>
        </div>
      `).join('');
    }

    if (window.lucide) lucide.createIcons();

    // Calculations
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tip = subtotal * 0.15;
    const total = subtotal + tip;
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    if (cartCountEl) cartCountEl.textContent = totalCount;
    if (cartSubtotalEl) cartSubtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    if (cartTipEl) cartTipEl.textContent = `$${tip.toFixed(2)}`;
    if (cartTotalEl) cartTotalEl.textContent = `$${total.toFixed(2)}`;
  }

  window.changeCartQty = function(id, delta) {
    const item = cart.find(i => i.id === id);
    if (item) {
      item.quantity += delta;
      if (item.quantity <= 0) {
        cart = cart.filter(i => i.id !== id);
      }
      updateCartUI();
    }
  };

  // Checkout Handler
  const successModal = document.getElementById('success-modal');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const modalMessage = document.getElementById('modal-message-text');

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) return;
      toggleCart(false);
      if (modalMessage) {
        modalMessage.textContent = `Thank you! Your order of ${cart.length} item(s) has been received. Our master barista is hand-pouring your brew right now.`;
      }
      if (successModal) successModal.classList.add('open');
      cart = [];
      updateCartUI();
    });
  }

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      if (successModal) successModal.classList.remove('open');
    });
  }

  // --------------------------------------------------------------------------
  // Table Reservation Form Submission
  // --------------------------------------------------------------------------
  const reservationForm = document.getElementById('reservation-form');
  if (reservationForm) {
    reservationForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (modalMessage) {
        modalMessage.textContent = 'Your table reservation at AURA COFFEE has been confirmed! A confirmation email and calendar invitation have been sent.';
      }
      if (successModal) successModal.classList.add('open');
      reservationForm.reset();
    });
  }

  // --------------------------------------------------------------------------
  // Web Audio API Synthesizer (Procedural Cafe Ambience)
  // --------------------------------------------------------------------------
  let audioCtx = null;
  let isAudioPlaying = false;
  let masterGain = null;

  const audioToggleBtn = document.getElementById('audio-toggle');
  const audioIcon = document.getElementById('audio-icon');

  function initAudioSynthesizer() {
    if (audioCtx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();

    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.15;
    masterGain.connect(audioCtx.destination);

    // Warm Ambient Hum (Low Frequency Sine Swell)
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(110, audioCtx.currentTime); // A2 chord
    osc2.frequency.setValueAtTime(164.81, audioCtx.currentTime); // E3

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, audioCtx.currentTime);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(masterGain);

    osc1.start();
    osc2.start();
  }

  if (audioToggleBtn) {
    audioToggleBtn.addEventListener('click', () => {
      if (!isAudioPlaying) {
        initAudioSynthesizer();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        masterGain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        isAudioPlaying = true;
        audioToggleBtn.style.color = 'var(--accent-gold)';
        if (audioIcon) audioIcon.setAttribute('data-lucide', 'volume-2');
      } else {
        if (masterGain) masterGain.gain.setValueAtTime(0, audioCtx.currentTime);
        isAudioPlaying = false;
        audioToggleBtn.style.color = 'var(--text-main)';
        if (audioIcon) audioIcon.setAttribute('data-lucide', 'volume-x');
      }
      if (window.lucide) lucide.createIcons();
    });
  }

  // --------------------------------------------------------------------------
  // Day / Night Theme Toggle
  // --------------------------------------------------------------------------
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const body = document.body;
      const isDark = body.getAttribute('data-theme') !== 'day';
      if (isDark) {
        body.setAttribute('data-theme', 'day');
        if (themeIcon) themeIcon.setAttribute('data-lucide', 'sun');
      } else {
        body.setAttribute('data-theme', 'dark');
        if (themeIcon) themeIcon.setAttribute('data-lucide', 'moon');
      }
      if (window.lucide) lucide.createIcons();
    });
  }

  // --------------------------------------------------------------------------
  // AI Sommelier - Pairing Recommender Logic
  // --------------------------------------------------------------------------
  (function initPairingRecommender() {
    let currentQuizStep = 1;
    const quizSelection = { vibe: null, flavor: null, pastry: null };

    const pairingsDatabase = [
      {
        vibes: ['morning', 'focus'],
        flavors: ['citrus', 'creamy'],
        pastries: ['tart', 'croissant'],
        drink: { name: 'Iced Uji Matcha Espresso', price: 6.75, image: 'assets/images/matcha-latte.jpg', desc: 'Ceremonial grade matcha layered with cold whole milk & espresso float.' },
        pastry: { name: 'Zesty Lemon Curd Tart', price: 5.25, image: 'assets/images/artisanal-croissant.jpg', desc: 'Crisp pastry shell filled with organic San Francisco lemon curd.' },
        matchRate: '99%',
        notes: 'The crisp citrus notes of the lemon curd illuminate the grassy floral matcha and bold espresso ristretto float.'
      },
      {
        vibes: ['cozy', 'morning'],
        flavors: ['chocolate', 'nutty'],
        pastries: ['croissant', 'cookie'],
        drink: { name: 'Artisan Caramel Macchiato', price: 6.50, image: 'assets/images/caramel-macchiato.jpg', desc: 'Layered double espresso with golden caramel drizzle & oat milk.' },
        pastry: { name: 'Toasted Almond Croissant', price: 5.75, image: 'assets/images/artisanal-croissant.jpg', desc: '81-layer French butter croissant filled with almond frangipane.' },
        matchRate: '98%',
        notes: 'The rich caramel drizzle and deep chocolate undertones complement the toasted almond frangipane butter layers.'
      },
      {
        vibes: ['indulgent', 'cozy'],
        flavors: ['chocolate', 'creamy'],
        pastries: ['cookie', 'cake'],
        drink: { name: 'Velvet Nitro Cold Brew', price: 6.25, image: 'assets/images/nitro-cold-brew.jpg', desc: 'Nitrogen-infused cold brew with velvety micro-foam head.' },
        pastry: { name: 'Valrhona Cocoa Cookie', price: 4.75, image: 'assets/images/artisanal-croissant.jpg', desc: 'Decadent dark chocolate chunk cookie with Maldon sea salt.' },
        matchRate: '97%',
        notes: 'Cold brew nitrogen velvet microfoam softens the intense 70% dark Valrhona cocoa sea salt cookie.'
      },
      {
        vibes: ['focus', 'indulgent'],
        flavors: ['nutty', 'chocolate'],
        pastries: ['croissant', 'cake'],
        drink: { name: 'Cardamom Cinnamon Latte', price: 6.00, image: 'assets/images/caramel-macchiato.jpg', desc: 'Spiced single-origin espresso with steamed microfoam.' },
        pastry: { name: 'Toasted Almond Croissant', price: 5.75, image: 'assets/images/artisanal-croissant.jpg', desc: 'Flaky almond frangipane French croissant.' },
        matchRate: '96%',
        notes: 'Warm cardamom and sweet cinnamon spice enhance the nutty toasted almond butter pastry.'
      }
    ];

    const stepTitleEl = document.getElementById('quiz-step-title');
    const stepDots = document.querySelectorAll('.step-dot');
    const step1El = document.getElementById('quiz-step-1');
    const step2El = document.getElementById('quiz-step-2');
    const step3El = document.getElementById('quiz-step-3');
    const resultEl = document.getElementById('quiz-result');

    const resultDrinkImg = document.getElementById('result-drink-img');
    const resultDrinkName = document.getElementById('result-drink-name');
    const resultDrinkDesc = document.getElementById('result-drink-desc');
    const resultDrinkPrice = document.getElementById('result-drink-price');

    const resultPastryImg = document.getElementById('result-pastry-img');
    const resultPastryName = document.getElementById('result-pastry-name');
    const resultPastryDesc = document.getElementById('result-pastry-desc');
    const resultPastryPrice = document.getElementById('result-pastry-price');

    const harmonyPercentage = document.getElementById('harmony-percentage');
    const harmonyBar = document.getElementById('harmony-bar');
    const harmonyNotesText = document.getElementById('harmony-notes-text');
    const pairingBundlePrice = document.getElementById('pairing-bundle-price');
    const pairingOldPrice = document.getElementById('pairing-old-price');

    const btnAddPairingBundle = document.getElementById('btn-add-pairing-bundle');
    const btnRestartQuiz = document.getElementById('btn-restart-quiz');

    let activeRecommendation = null;

    function updateStepIndicator(step) {
      currentQuizStep = step;
      stepDots.forEach((dot, index) => {
        if (index + 1 <= step) dot.classList.add('active');
        else dot.classList.remove('active');
      });

      if (step === 1) {
        if (stepTitleEl) stepTitleEl.textContent = 'Step 1: Select Your Current Vibe';
        if (step1El) step1El.style.display = 'block';
        if (step2El) step2El.style.display = 'none';
        if (step3El) step3El.style.display = 'none';
        if (resultEl) resultEl.style.display = 'none';
      } else if (step === 2) {
        if (stepTitleEl) stepTitleEl.textContent = 'Step 2: Preferred Flavor Notes';
        if (step1El) step1El.style.display = 'none';
        if (step2El) step2El.style.display = 'block';
        if (step3El) step3El.style.display = 'none';
        if (resultEl) resultEl.style.display = 'none';
      } else if (step === 3) {
        if (stepTitleEl) stepTitleEl.textContent = 'Step 3: Choose Pastry Style';
        if (step1El) step1El.style.display = 'none';
        if (step2El) step2El.style.display = 'none';
        if (step3El) step3El.style.display = 'block';
        if (resultEl) resultEl.style.display = 'none';
      }
    }

    // Step 1 Options
    document.querySelectorAll('#quiz-step-1 .quiz-option-card').forEach(btn => {
      btn.addEventListener('click', () => {
        quizSelection.vibe = btn.getAttribute('data-vibe');
        updateStepIndicator(2);
      });
    });

    // Step 2 Options
    document.querySelectorAll('#quiz-step-2 .quiz-option-card').forEach(btn => {
      btn.addEventListener('click', () => {
        quizSelection.flavor = btn.getAttribute('data-flavor');
        updateStepIndicator(3);
      });
    });

    // Step 3 Options -> Calculate & Show Result
    document.querySelectorAll('#quiz-step-3 .quiz-option-card').forEach(btn => {
      btn.addEventListener('click', () => {
        quizSelection.pastry = btn.getAttribute('data-pastry');
        showRecommendation();
      });
    });

    function showRecommendation() {
      // Find match in database
      const match = pairingsDatabase.find(p => 
        p.vibes.includes(quizSelection.vibe) || 
        p.flavors.includes(quizSelection.flavor)
      ) || pairingsDatabase[1];

      activeRecommendation = match;

      const drinkPrice = match.drink.price;
      const pastryPrice = match.pastry.price;
      const totalOriginal = drinkPrice + pastryPrice;
      const bundleDiscountPrice = (totalOriginal * 0.85).toFixed(2); // 15% off

      if (resultDrinkImg) resultDrinkImg.src = match.drink.image;
      if (resultDrinkName) resultDrinkName.textContent = match.drink.name;
      if (resultDrinkDesc) resultDrinkDesc.textContent = match.drink.desc;
      if (resultDrinkPrice) resultDrinkPrice.textContent = `$${drinkPrice.toFixed(2)}`;

      if (resultPastryImg) resultPastryImg.src = match.pastry.image;
      if (resultPastryName) resultPastryName.textContent = match.pastry.name;
      if (resultPastryDesc) resultPastryDesc.textContent = match.pastry.desc;
      if (resultPastryPrice) resultPastryPrice.textContent = `$${pastryPrice.toFixed(2)}`;

      if (harmonyPercentage) harmonyPercentage.textContent = `${match.matchRate} Match`;
      if (harmonyBar) harmonyBar.style.width = match.matchRate;
      if (harmonyNotesText) harmonyNotesText.textContent = `"${match.notes}"`;

      if (pairingBundlePrice) pairingBundlePrice.textContent = `$${bundleDiscountPrice}`;
      if (pairingOldPrice) pairingOldPrice.textContent = `$${totalOriginal.toFixed(2)}`;

      // Hide quiz steps, show result
      if (step1El) step1El.style.display = 'none';
      if (step2El) step2El.style.display = 'none';
      if (step3El) step3El.style.display = 'none';
      if (resultEl) resultEl.style.display = 'block';

      if (stepTitleEl) stepTitleEl.textContent = 'Sommelier Pairing Selected';
    }

    // Add Bundle to Cart
    if (btnAddPairingBundle) {
      btnAddPairingBundle.addEventListener('click', () => {
        if (!activeRecommendation) return;

        const bundleDiscountPrice = (activeRecommendation.drink.price + activeRecommendation.pastry.price) * 0.85;

        addToCart({
          id: 'bundle-' + Date.now(),
          name: `${activeRecommendation.drink.name} + ${activeRecommendation.pastry.name} (Sommelier Bundle)`,
          price: parseFloat(bundleDiscountPrice.toFixed(2)),
          image: activeRecommendation.drink.image
        });
      });
    }

    // Restart Quiz
    if (btnRestartQuiz) {
      btnRestartQuiz.addEventListener('click', () => {
        quizSelection.vibe = null;
        quizSelection.flavor = null;
        quizSelection.pastry = null;
        updateStepIndicator(1);
      });
    }
  })();

})();
