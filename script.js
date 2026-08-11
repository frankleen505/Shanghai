  // ---------- Header scroll state ----------
  const header = document.getElementById('siteHeader');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  });

  // ---------- Mobile nav ----------
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    navToggle.classList.remove('open');
    navLinks.classList.remove('open');
  }));

  // ---------- Hero slider ----------
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('#heroDots button');
  const headline = document.getElementById('heroHeadline');
  const sub = document.getElementById('heroSub');
  const price = document.getElementById('heroPrice');
  const heroData = [
    { h: 'Wood-Fired<br><em>Flatbread</em>', s: "Charred at 900°, piled high with slow-smoked brisket, pickled onion, and a whipped ember sauce. Ready in 12 minutes flat.", p: '₦8,500' },
    { h: 'Charred Chicken<br><em>Grain Bowl</em>', s: "Farro and roasted squash under a charred chicken thigh, finished with a bright tahini drizzle.", p: '₦7,000' },
    { h: 'Truffle<br><em>Loaded Fries</em>', s: "Hand-cut fries under aged parmesan, black truffle oil, and a scatter of fresh chive.", p: '₦5,000' }
  ];
  let current = 0, timer;
  function goTo(i){
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = i;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
    headline.innerHTML = heroData[current].h;
    sub.textContent = heroData[current].s;
    price.textContent = heroData[current].p;
  }
  function next(){ goTo((current + 1) % slides.length); }
  function startAutoplay(){ timer = setInterval(next, 5500); }
  dots.forEach((d,i) => d.addEventListener('click', () => { clearInterval(timer); goTo(i); startAutoplay(); }));
  startAutoplay();

  // ---------- Grain field particles ----------
  const grainField = document.getElementById('grainField');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced) {
    for (let i = 0; i < 26; i++) {
      const s = document.createElement('span');
      s.style.left = Math.random() * 100 + '%';
      s.style.animationDuration = (9 + Math.random() * 10) + 's';
      s.style.animationDelay = (Math.random() * 12) + 's';
      s.style.opacity = 0.2 + Math.random() * 0.3;
      grainField.appendChild(s);
    }
  }

  // ---------- Menu tab filter ----------
  const tabs = document.querySelectorAll('.tab');
  const cards = document.querySelectorAll('.dish-card');
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const f = tab.dataset.filter;
    cards.forEach(c => {
      const show = f === 'all' || c.dataset.cat === f;
      c.style.display = show ? 'flex' : 'none';
    });
  }));

  // ---------- Toast helper ----------
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toastText');
  function showToast(msg){
    toastText.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  // ---------- Cart ----------
  let cart = []; // { name, price, qty }
  const cartBtn = document.getElementById('cartBtn');
  const cartClose = document.getElementById('cartClose');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartItemsEl = document.getElementById('cartItems');
  const cartEmptyEl = document.getElementById('cartEmpty');
  const cartFootEl = document.getElementById('cartFoot');
  const cartCountEl = document.getElementById('cartCount');
  const cartSubtotalEl = document.getElementById('cartSubtotal');

  function openCart(){ cartDrawer.classList.add('open'); cartOverlay.classList.add('open'); }
  function closeCart(){ cartDrawer.classList.remove('open'); cartOverlay.classList.remove('open'); }
  cartBtn.addEventListener('click', openCart);
  cartClose.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);

  function addToCart(name, price, qty = 1){
    const existing = cart.find(i => i.name === name);
    if (existing) existing.qty += qty;
    else cart.push({ name, price, qty });
    renderCart();
    showToast(name + ' added to your order');
  }
  function changeQty(name, delta){
    const item = cart.find(i => i.name === name);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter(i => i.name !== name);
    renderCart();
  }
  function removeItem(name){
    cart = cart.filter(i => i.name !== name);
    renderCart();
  }
  function renderCart(){
    const totalQty = cart.reduce((s,i) => s + i.qty, 0);
    cartCountEl.textContent = totalQty;
    cartCountEl.classList.toggle('show', totalQty > 0);

    if (cart.length === 0){
      cartEmptyEl.style.display = 'flex';
      cartFootEl.style.display = 'none';
      cartItemsEl.querySelectorAll('.cart-line').forEach(el => el.remove());
      return;
    }
    cartEmptyEl.style.display = 'none';
    cartFootEl.style.display = 'block';
    cartItemsEl.querySelectorAll('.cart-line').forEach(el => el.remove());

    let subtotal = 0;
    cart.forEach(item => {
      subtotal += item.price * item.qty;
      const line = document.createElement('div');
      line.className = 'cart-line';
      line.innerHTML = `
        <div class="cart-line-info">
          <h5>${item.name}</h5>
          <span>₦${item.price.toLocaleString('en-NG')}</span>
        </div>
        <div class="cart-qty">
          <button class="qty-minus" aria-label="Remove one">–</button>
          <span>${item.qty}</span>
          <button class="qty-plus" aria-label="Add one">+</button>
        </div>
        <button class="cart-remove" aria-label="Remove item"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      `;
      line.querySelector('.qty-minus').addEventListener('click', () => changeQty(item.name, -1));
      line.querySelector('.qty-plus').addEventListener('click', () => changeQty(item.name, 1));
      line.querySelector('.cart-remove').addEventListener('click', () => removeItem(item.name));
      cartItemsEl.appendChild(line);
    });
    cartSubtotalEl.textContent = '₦' + subtotal.toLocaleString('en-NG');
  }

  document.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = btn.closest('.dish-card');
      const name = card.querySelector('h4').textContent;
      const price = parseFloat(card.querySelector('.dish-price').textContent.replace(/[₦,]/g, ''));
      addToCart(name, price);
    });
  });

  // ---------- Dish detail modal ----------
  const dishOverlay = document.getElementById('dishOverlay');
  const dishModal = document.getElementById('dishModal');
  const dmImage = document.getElementById('dmImage');
  const dmRatingVal = document.getElementById('dmRatingVal');
  const dmCat = document.getElementById('dmCat');
  const dmName = document.getElementById('dmName');
  const dmDesc = document.getElementById('dmDesc');
  const dmPrice = document.getElementById('dmPrice');
  const dmQty = document.getElementById('dmQty');
  const dmMinus = document.getElementById('dmMinus');
  const dmPlus = document.getElementById('dmPlus');
  const dmAddBtn = document.getElementById('dmAddBtn');

  const catLabels = { flatbread: 'Flatbread', bowl: 'Grain Bowl', fries: 'Loaded Fries', wrap: 'Hand Wrap' };
  let activeDish = null;
  let modalQty = 1;

  function openDish(card){
    const img = card.querySelector('.dish-media img');
    const name = card.querySelector('h4').textContent;
    const priceText = card.querySelector('.dish-price').textContent;
    const price = parseFloat(priceText.replace(/[₦,]/g, ''));
    const rating = card.querySelector('.dish-rating').textContent.trim();
    const full = card.dataset.full || card.querySelector('.dish-body p').textContent;
    const cat = catLabels[card.dataset.cat] || '';

    activeDish = { name, price };
    modalQty = 1;

    dmImage.src = img.src;
    dmImage.alt = img.alt;
    dishModal.querySelector('.dish-modal-rating').style.display = 'flex';
    dmRatingVal.textContent = rating;
    dmCat.textContent = cat;
    dmName.textContent = name;
    dmDesc.textContent = full;
    dmPrice.textContent = priceText;
    dmQty.textContent = modalQty;

    dishOverlay.classList.add('open');
    dishModal.classList.add('open');
  }
  function closeDish(){
    dishOverlay.classList.remove('open');
    dishModal.classList.remove('open');
  }

  document.querySelectorAll('.dish-card').forEach(card => {
    card.addEventListener('click', () => openDish(card));
  });
  document.getElementById('dishModalClose').addEventListener('click', closeDish);
  dishOverlay.addEventListener('click', closeDish);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDish();
  });

  dmMinus.addEventListener('click', () => {
    modalQty = Math.max(1, modalQty - 1);
    dmQty.textContent = modalQty;
  });
  dmPlus.addEventListener('click', () => {
    modalQty += 1;
    dmQty.textContent = modalQty;
  });
  dmAddBtn.addEventListener('click', () => {
    if (!activeDish) return;
    addToCart(activeDish.name, activeDish.price, modalQty);
    closeDish();
  });

  // ---------- Combos (reuse the same quick-view modal) ----------
  const combos = {
    harvest: {
      name: 'The Harvest Combo',
      tag: 'Feeds Two',
      price: 16000,
      image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=75',
      desc: "Built for two. Includes one Smoked Brisket Flatbread, one order of Truffle Loaded Fries, and two soft drinks — priced below what the three would cost separately."
    },
    fireside: {
      name: 'Fireside Feast for Four',
      tag: 'Limited Run',
      price: 42000,
      image: 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=900&q=75',
      desc: "Our biggest spread, made for a full table. Includes two flatbreads of your choice, one grain bowl, two orders of loaded fries, and four soft drinks. Limited to weekends while supplies last."
    }
  };

  function openCombo(slug){
    const c = combos[slug];
    if (!c) return;

    activeDish = { name: c.name, price: c.price };
    modalQty = 1;

    dmImage.src = c.image;
    dmImage.alt = c.name;
    dishModal.querySelector('.dish-modal-rating').style.display = 'none';
    dmCat.textContent = c.tag;
    dmName.textContent = c.name;
    dmDesc.textContent = c.desc;
    dmPrice.textContent = '₦' + c.price.toLocaleString('en-NG');
    dmQty.textContent = modalQty;

    dishOverlay.classList.add('open');
    dishModal.classList.add('open');
  }

  document.querySelectorAll('.combo-card').forEach(card => {
    card.addEventListener('click', () => openCombo(card.dataset.combo));
  });

  document.getElementById('ckPayment').addEventListener('change', (e) => {
    document.getElementById('bankDetails').style.display = e.target.value === 'Bank Transfer' ? 'flex' : 'none';
  });

  const checkoutBtn = document.getElementById('checkoutBtn');
  checkoutBtn.addEventListener('click', async () => {
    if (cart.length === 0) return;

    const name = document.getElementById('ckName').value.trim();
    const phone = document.getElementById('ckPhone').value.trim();
    const address = document.getElementById('ckAddress').value.trim();
    const payment = document.getElementById('ckPayment').value;

    if (!name || !phone || !address) {
      showToast('Please add your name, phone, and delivery address');
      return;
    }

    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const orderLines = cart.map(i => `${i.qty} x ${i.name} — ₦${(i.price * i.qty).toLocaleString('en-NG')}`).join('\n');

    checkoutBtn.disabled = true;
    checkoutBtn.textContent = 'Sending…';

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: '2b9188d7-ad4c-4676-8e11-321fa9a9a619',
          subject: 'New Shanghai Octopus Order',
          from_name: 'Shanghai Octopus Website',
          customer_name: name,
          customer_phone: phone,
          delivery_address: address,
          payment_method: payment,
          order_details: orderLines,
          subtotal: '₦' + subtotal.toLocaleString('en-NG')
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast('Order sent to the kitchen — thank you!');
        cart = [];
        document.getElementById('ckName').value = '';
        document.getElementById('ckPhone').value = '';
        document.getElementById('ckAddress').value = '';
        document.getElementById('ckPayment').value = 'Cash on Delivery';
        document.getElementById('bankDetails').style.display = 'none';
        renderCart();
        closeCart();
      } else {
        showToast('Something went wrong sending that order — please call us');
      }
    } catch (err) {
      showToast('Could not reach the server — check your connection');
    } finally {
      checkoutBtn.disabled = false;
      checkoutBtn.textContent = 'Checkout';
    }
  });

  // ---------- Footer placeholder links ----------
  // These pages (order tracking, catering, gift cards, careers, privacy, terms, socials)
  // aren't built yet in this demo — give a clear response instead of doing nothing.
  document.querySelectorAll('footer a[href="#"], .socials a').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      showToast("This page isn't built yet in the demo");
    });
  });

  // ---------- Reservation form ----------
  const reserveForm = document.getElementById('reserveForm');
  const reserveSubmitBtn = document.getElementById('reserveSubmitBtn');
  reserveForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    reserveSubmitBtn.disabled = true;
    reserveSubmitBtn.textContent = 'Sending…';

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(reserveForm)))
      });
      const data = await res.json();
      if (data.success) {
        showToast('Table request sent — confirming by text shortly');
        reserveForm.reset();
      } else {
        showToast('Something went wrong sending that — please call us instead');
      }
    } catch (err) {
      showToast('Could not reach the server — check your connection');
    } finally {
      reserveSubmitBtn.disabled = false;
      reserveSubmitBtn.textContent = 'Book This Table';
    }
  });

  // ---------- Newsletter form ----------
  const newsForm = document.getElementById('newsForm');
  const newsSubmitBtn = newsForm.querySelector('button[type="submit"]');
  newsForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    newsSubmitBtn.disabled = true;
    newsSubmitBtn.textContent = 'Joining…';

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(newsForm)))
      });
      const data = await res.json();
      if (data.success) {
        showToast("You're on the list — welcome to Shanghai Octopus");
        newsForm.reset();
      } else {
        showToast('Something went wrong — please try again');
      }
    } catch (err) {
      showToast('Could not reach the server — check your connection');
    } finally {
      newsSubmitBtn.disabled = false;
      newsSubmitBtn.textContent = 'Join';
    }
  });

  // ---------- Journal articles ----------
  const articles = {
    'hand-baked': {
      meta: 'Behind the Line · 6 min read',
      title: 'Why we still bake every flatbread by hand',
      image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=75',
      byline: 'By the Shanghai Octopus kitchen team',
      paragraphs: [
        "Every flatbread that leaves our kitchen starts the same way: with someone's hands. Not a machine, not a press — a person, working a piece of dough that's been resting since before sunrise.",
        "We keep a starter culture going at all times. It gets fed twice a day, rests overnight, and never fully stops. That slow fermentation is what gives the crust its character — a little sour, a little chewy, blistered wherever the heat catches it hardest.",
        "The hearth runs at close to 900°F. At that temperature, a flatbread only needs about ninety seconds on the stone. Any longer and it burns before the toppings even warm through, so timing is everything, and timing is exactly the kind of thing a machine can't feel its way through the way a person can.",
        "We've been asked more than once why we don't switch to a press or a conveyor oven — it would certainly be faster, and cheaper to staff. But every hand-stretched round comes out slightly different: a thinner patch here, a thicker edge there, a shape that's never quite symmetrical. That inconsistency is the point. It's what makes a flatbread from Shanghai Octopus look like it actually came from somewhere, not off a line.",
        "So the dough still gets shaped by hand, docked by hand, and slid into the fire on a wooden peel, the same way it was on our very first night."
      ]
    },
    'three-farms': {
      meta: 'Sourcing · 5 min read',
      title: 'The three farms that feed our menu',
      image: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=1200&q=75',
      byline: 'By the Shanghai Octopus kitchen team',
      paragraphs: [
        "Everything on the menu traces back to one of three farms, all within about forty miles of the kitchen. We didn't plan it that way from day one — it happened gradually, one relationship at a time, until we realized we could name exactly where almost every ingredient came from.",
        "The produce farm handles anything that needs to be picked that morning: peppers, herbs, greens, whatever's actually in season instead of whatever's convenient. If a delivery doesn't show up because of weather, the menu changes that day. We'd rather adjust a dish than serve something trucked in from somewhere we don't know.",
        "The grain farm supplies the farro, wheat, and wild rice that end up in our bowls and dough. They mill in small batches, so what we're cooking with today was still a stalk in a field a few weeks ago — a very different thing from flour that's been sitting in a warehouse for months.",
        "The third is a small livestock operation that supplies our brisket and lamb, raised without the shortcuts that make meat cheap but flavorless. It costs more. It's also the difference between a shoulder that falls apart after twelve hours in the smoker and one that just goes tough.",
        "None of this makes us the cheapest option in town, and we're fine with that. We'd rather cook well with a short list of people we trust than cook fast with a long one we don't."
      ]
    },
    'honey-harissa': {
      meta: 'On the Menu · 4 min read',
      title: 'Building the Honey–Harissa Flatbread',
      image: 'https://images.unsplash.com/photo-1601924582970-9238bcb495d9?auto=format&fit=crop&w=1200&q=75',
      byline: 'By the Shanghai Octopus kitchen team',
      paragraphs: [
        "This dish didn't start on the menu. It started as staff meal — the food the kitchen throws together for itself before service, usually out of whatever's about to expire.",
        "One night, that meant a half tub of feta, a spoonful of chili honey left over from a catering order, and some mint that needed using. Whipped together on a scrap of dough and thrown in the hearth, it disappeared in about four minutes flat, and three different people asked why it wasn't on the actual menu.",
        "It took a few more rounds to get right. The first version was too sweet — the honey needed real heat behind it, so we started blending it with harissa instead of using it plain. The feta needed to be whipped, not crumbled, so it would melt into the crust rather than sitting on top of it. And the mint had to go on at the very end, off the heat, or it wilted into nothing.",
        "It's been on the menu for a season now and hasn't slowed down — it regularly outsells dishes that have been here since we opened. Sometimes the best thing on the menu is just whatever the kitchen makes for itself when no one's watching."
      ]
    },
    'fire-station': {
      meta: 'Behind the Line · 7 min read',
      title: 'A day at the fire station, start to close',
      image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=75',
      byline: 'By the Shanghai Octopus kitchen team',
      paragraphs: [
        "6:15am — The hearth gets lit before anyone else arrives. It takes close to two hours to come up to temperature properly, so whoever opens is, in a very real sense, the first person to start the whole day.",
        "7:30am — Deliveries start arriving: produce first, then grain, then whatever the meat order looks like that day. Everything gets checked against what was actually ordered, not just what showed up in the box.",
        "9:00am — Prep. Dough gets shaped, sauces get built, the brisket that's been smoking overnight comes off and gets rested. This is the quietest part of the day, and also the part where most of the actual flavor gets decided.",
        "11:30am — Doors open. The next several hours are a different kind of work entirely — fast, reactive, no room to second-guess a plate once it's fired. A good line cook can read a ticket rail without stopping to think about it.",
        "3:00pm — A short lull between lunch and dinner. This is when the fire station gets restocked, tools get cleaned, and anyone who hasn't eaten yet finally does.",
        "5:00pm to close — Dinner service, usually busier and longer than lunch. The last flatbread of the night often goes out well after most of the dining room has cleared, because someone always orders one more thing right before we lock the doors.",
        "By close, the hearth's been running for over sixteen hours. It'll be banked down overnight and relit again before sunrise — the same cycle, every single day."
      ]
    },
    'grain-bowls': {
      meta: 'Sourcing · 5 min read',
      title: 'Grain bowls, actually explained',
      image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=75',
      byline: 'By the Shanghai Octopus kitchen team',
      paragraphs: [
        "\"Grain bowl\" gets used to describe a lot of different things, so it's worth explaining what's actually underneath ours, because it changes more often than people expect.",
        "Farro is our default through most of the year — it's nutty, holds its shape well under a warm topping, and doesn't turn to mush if a bowl sits for a few minutes before it's picked up. It's what you'll get under the Charred Chicken Grain Bowl most days.",
        "Wild rice shows up when we want something lighter and slightly chewier — it pairs well with the Citrus Salmon Bowl in particular, since its earthiness balances out the brightness of the citrus instead of competing with it.",
        "We'll occasionally swap in quinoa for a faster-cooking, lighter base, usually during the hottest stretch of summer when a heavier grain feels like too much.",
        "The choice isn't random, and it isn't fixed either. Our grain farm mills in small batches, so what's actually available shifts through the year — and we'd rather build the bowl around what's genuinely fresh than lock a single grain onto the menu forever just for consistency's sake."
      ]
    },
    'meet-idris': {
      meta: 'People · 6 min read',
      title: 'Meet Idris Kane, our head chef',
      image: 'images/idris-kane.jpg',
      byline: 'By the Shanghai Octopus kitchen team',
      paragraphs: [
        "Before Shanghai Octopus, Idris ran a food truck for three years — flatbreads out of a converted trailer, parked wherever the lunch crowds were biggest. \"You learn fast when you've got four burners and a line forming,\" he says. \"There's no room to hide a bad dish behind plating.\"",
        "That instinct carried straight into the kitchen here. Idris designed the hearth-first menu specifically around dishes that could be built fast without cutting corners — the brisket flatbread was one of the very first things he put on paper, before the restaurant even had a name.",
        "Ask him what he's proudest of and it's not a specific dish — it's the fact that the kitchen runs the same whether he's on the line or not. \"If the food changes when I leave the building, I haven't done my job. The recipe has to live in the whole team, not just in my head.\"",
        "Outside the kitchen, he spends most of his time visiting the farms that supply Shanghai Octopus directly — something he insists on doing personally rather than leaving to a supplier relationship on paper. \"If I'm going to put a farm's name on the menu, I want to have actually stood in the field.\"",
        "These days you'll usually find him at the pass during dinner service, tasting everything that goes out, one plate at a time."
      ]
    }
  };

  const articleOverlay = document.getElementById('articleOverlay');
  const articleModal = document.getElementById('articleModal');
  const amImage = document.getElementById('amImage');
  const amMeta = document.getElementById('amMeta');
  const amTitle = document.getElementById('amTitle');
  const amByline = document.getElementById('amByline');
  const amContent = document.getElementById('amContent');

  function openArticle(slug, card){
    const data = articles[slug];
    if (!data) return;
    amImage.src = data.image;
    amImage.alt = data.title;
    amMeta.textContent = data.meta;
    amTitle.textContent = data.title;
    amByline.textContent = data.byline;
    amContent.innerHTML = data.paragraphs.map(p => `<p>${p}</p>`).join('');
    articleModal.scrollTop = 0;
    document.querySelector('.article-modal-scroll').scrollTop = 0;
    articleOverlay.classList.add('open');
    articleModal.classList.add('open');
  }
  function closeArticle(){
    articleOverlay.classList.remove('open');
    articleModal.classList.remove('open');
  }
  document.querySelectorAll('.post-card').forEach(card => {
    card.addEventListener('click', (e) => {
      e.preventDefault();
      openArticle(card.dataset.article, card);
    });
  });
  document.getElementById('articleModalClose').addEventListener('click', closeArticle);
  articleOverlay.addEventListener('click', closeArticle);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeArticle();
  });

  // ---------- Journal tab filter ----------
  const journalTabs = document.querySelectorAll('#journalTabs .tab');
  const postCards = document.querySelectorAll('.post-card');
  journalTabs.forEach(tab => tab.addEventListener('click', () => {
    journalTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const f = tab.dataset.jfilter;
    postCards.forEach(c => {
      const show = f === 'all' || c.dataset.jcat === f;
      c.style.display = show ? 'flex' : 'none';
    });
  }));

  // ---------- Scroll reveal ----------
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }
