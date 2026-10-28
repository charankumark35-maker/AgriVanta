/**
 * AgriVanta Marketplace Upgrade Controller
 * Handles Shopping Cart Drawer, Checkout, Farmer Selling Option, and Order Tracking.
 */
(function() {
  'use strict';

  // Shopping Cart State (saved in localStorage for persistence)
  let cart = [];
  try {
    const saved = localStorage.getItem('agrivanta_cart');
    cart = saved ? JSON.parse(saved) : [];
  } catch (e) {
    cart = [];
  }

  // Local sample orders cache if offline
  let userOrders = [];
  try {
    const savedOrders = localStorage.getItem('agrivanta_orders');
    userOrders = savedOrders ? JSON.parse(savedOrders) : [
      {
        id: 101,
        created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
        status: "shipped",
        total_amount: 1470.0,
        shipping_address: "Plot 14, Warangal Farm Road, Telangana",
        items: [
          { product_name: "Certified Hybrid Basmati Paddy Seeds", quantity: 2, unit_price: 480.0 },
          { product_name: "Cold-Pressed Bio-Neem Oil", quantity: 1, unit_price: 510.0 }
        ]
      },
      {
        id: 102,
        created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
        status: "delivered",
        total_amount: 1250.0,
        shipping_address: "Near Mandi Gate, Guntur, Andhra Pradesh",
        items: [
          { product_name: "Balanced NPK 19-19-19 Fertilizer", quantity: 1, unit_price: 1250.0 }
        ]
      }
    ];
  } catch (e) {
    userOrders = [];
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCartDrawer();
    initCheckoutModal();
    initFarmerSellModal();
    initTrackOrdersModal();
    updateCartUI();
    overrideAddToCartButtons();
  });

  function saveCart() {
    try {
      localStorage.setItem('agrivanta_cart', JSON.stringify(cart));
    } catch (e) {}
    updateCartUI();
  }

  function saveOrders() {
    try {
      localStorage.setItem('agrivanta_orders', JSON.stringify(userOrders));
    } catch (e) {}
  }

  // ==================== OVERRIDE ADD TO CART BUTTONS ====================
  function overrideAddToCartButtons() {
    // Intercept clicks on marketplace cards
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.epc-add-btn');
      if (!btn) return;

      const card = btn.closest('.ecommerce-product-card');
      if (!card) return;

      const title = card.querySelector('.epc-title')?.textContent?.trim() || 'Farm Product';
      const priceText = card.querySelector('.epc-price')?.textContent?.trim() || '₹500';
      const numPrice = parseFloat(priceText.replace(/[^0-9.]/g, '')) || 500;
      const thumb = card.querySelector('.epc-thumb-wrap img')?.src || '';

      addToCartItem({
        id: 'p_' + title.replace(/\s+/g, '_').toLowerCase(),
        name: title,
        price: numPrice,
        image: thumb,
        quantity: 1
      });

      // Show toast
      showCartToast(`Added "${title}" to your cart!`);
    });
  }

  function addToCartItem(item) {
    const existing = cart.find(ci => ci.name === item.name);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ ...item });
    }
    saveCart();
  }

  function updateCartUI() {
    const totalQty = cart.reduce((acc, i) => acc + i.quantity, 0);
    const subtotal = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0);

    // Update floating pill badge
    const badge = document.getElementById('cartCount');
    if (badge) {
      badge.textContent = totalQty;
      badge.classList.add('bump');
      setTimeout(() => badge.classList.remove('bump'), 250);
    }

    // Update drawer badges
    const drawerBadge = document.getElementById('drawerCartCount');
    if (drawerBadge) drawerBadge.textContent = totalQty;

    const drawerSubtotal = document.getElementById('drawerSubtotal');
    if (drawerSubtotal) drawerSubtotal.textContent = `₹${subtotal.toLocaleString('en-IN')}`;

    const drawerTotal = document.getElementById('drawerTotalAmount');
    if (drawerTotal) drawerTotal.textContent = `₹${subtotal.toLocaleString('en-IN')}`;

    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) checkoutBtn.disabled = cart.length === 0;

    // Render cart items inside drawer
    renderCartDrawerItems();
  }

  function renderCartDrawerItems() {
    const wrap = document.getElementById('cartItemsWrap');
    if (!wrap) return;

    if (cart.length === 0) {
      wrap.innerHTML = `
        <div class="empty-cart-state">
          <i class="fa-solid fa-cart-shopping"></i>
          <h4>Your Cart is Empty</h4>
          <p>Explore verified seeds, organic inputs, and farming tools to add items to your cart.</p>
        </div>
      `;
      return;
    }

    wrap.innerHTML = cart.map((item, idx) => `
      <div class="cart-item-row">
        <img class="ci-thumb" src="${item.image || 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=200&q=80'}" alt="${item.name}">
        <div class="ci-details">
          <div class="ci-title" title="${item.name}">${item.name}</div>
          <div class="ci-price">₹${item.price.toLocaleString('en-IN')}</div>
          <div class="ci-qty-ctrl">
            <button type="button" class="qty-btn" onclick="window.updateItemQty(${idx}, -1)">-</button>
            <span class="qty-val">${item.quantity}</span>
            <button type="button" class="qty-btn" onclick="window.updateItemQty(${idx}, 1)">+</button>
          </div>
        </div>
        <button type="button" class="ci-delete-btn" title="Remove" onclick="window.removeCartItem(${idx})">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
    `).join('');
  }

  window.updateItemQty = function(index, delta) {
    if (!cart[index]) return;
    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }
    saveCart();
  };

  window.removeCartItem = function(index) {
    cart.splice(index, 1);
    saveCart();
  };

  function showCartToast(msg) {
    const toast = document.getElementById('cartToast');
    const toastMsg = document.getElementById('toastMsg');
    if (toast && toastMsg) {
      toastMsg.textContent = msg;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2200);
    }
  }

  // ==================== CART DRAWER MODAL ====================
  function initCartDrawer() {
    const trigger = document.getElementById('cartPill');
    const backdrop = document.getElementById('cartModalBackdrop');
    const closeBtn = document.getElementById('closeCartBtn');

    if (trigger && backdrop) {
      trigger.addEventListener('click', () => {
        backdrop.style.display = 'flex';
      });
    }

    if (closeBtn && backdrop) {
      closeBtn.addEventListener('click', () => {
        backdrop.style.display = 'none';
      });
    }

    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.style.display = 'none';
      });
    }
  }

  // ==================== CHECKOUT MODAL ====================
  function initCheckoutModal() {
    const checkoutBtn = document.getElementById('checkoutBtn');
    const cartBackdrop = document.getElementById('cartModalBackdrop');
    const checkoutBackdrop = document.getElementById('checkoutModalBackdrop');
    const closeBtn = document.getElementById('closeCheckoutBtn');
    const form = document.getElementById('checkoutForm');

    if (checkoutBtn && checkoutBackdrop) {
      checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) return;
        if (cartBackdrop) cartBackdrop.style.display = 'none';
        checkoutBackdrop.style.display = 'flex';

        const subtotal = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0);
        const count = cart.reduce((acc, i) => acc + i.quantity, 0);

        document.getElementById('checkoutTotalDisplay').textContent = `₹${subtotal.toLocaleString('en-IN')}`;
        document.getElementById('checkoutItemsDisplay').textContent = `(${count} items)`;

        // Pre-fill phone if user logged in
        const user = window.AgriAPI?.getUser();
        if (user && user.phone) {
          const ph = document.getElementById('coPhone');
          if (ph && !ph.value) ph.value = user.phone;
        }
        if (user && user.location) {
          const loc = document.getElementById('coAddress');
          if (loc && !loc.value) loc.value = user.location;
        }
      });
    }

    if (closeBtn && checkoutBackdrop) {
      closeBtn.addEventListener('click', () => {
        checkoutBackdrop.style.display = 'none';
      });
    }

    if (checkoutBackdrop) {
      checkoutBackdrop.addEventListener('click', (e) => {
        if (e.target === checkoutBackdrop) checkoutBackdrop.style.display = 'none';
      });
    }

    // Payment radio toggle card highlight
    const paymentCards = document.querySelectorAll('.payment-card');
    paymentCards.forEach(pc => {
      pc.addEventListener('click', () => {
        paymentCards.forEach(c => c.classList.remove('active'));
        pc.classList.add('active');
      });
    });

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const address = document.getElementById('coAddress').value.trim();
        const phone = document.getElementById('coPhone').value.trim();
        const paymentMethod = document.querySelector('input[name="coPayment"]:checked')?.value || 'cash_on_delivery';
        const submitBtn = document.getElementById('confirmOrderBtn');

        if (!address || !phone) {
          alert('Please provide your complete delivery address and mobile number.');
          return;
        }

        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing Order with Mandi Logistics…';
        submitBtn.disabled = true;

        const subtotal = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0);

        // Attempt server API call
        let orderCreated = null;
        try {
          if (window.AgriAPI) {
            const apiItems = cart.map(item => ({
              product_id: 1, // Fallback product id
              quantity: item.quantity
            }));
            orderCreated = await window.AgriAPI.createOrder(apiItems, address, phone);
          }
        } catch (err) {
          console.warn('Backend order call warning, saving to local ledger:', err.message);
        }

        const newOrderRecord = {
          id: orderCreated?.id || Math.floor(1000 + Math.random() * 9000),
          created_at: new Date().toISOString(),
          status: "confirmed",
          total_amount: subtotal,
          shipping_address: address,
          items: cart.map(c => ({ product_name: c.name, quantity: c.quantity, unit_price: c.price }))
        };

        userOrders.unshift(newOrderRecord);
        saveOrders();

        setTimeout(() => {
          submitBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Order Confirmed!';
          submitBtn.style.background = '#15803d';

          setTimeout(() => {
            // Clear cart
            cart = [];
            saveCart();
            checkoutBackdrop.style.display = 'none';
            submitBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Place AgriVanta Order';
            submitBtn.style.background = '';
            submitBtn.disabled = false;
            form.reset();

            // Open Order Tracking view
            document.getElementById('openTrackOrdersBtn').click();
          }, 1000);
        }, 1200);
      });
    }
  }

  // ==================== FARMER SELLING OPTION ====================
  function initFarmerSellModal() {
    const trigger = document.getElementById('openSellModalBtn');
    const backdrop = document.getElementById('sellModalBackdrop');
    const closeBtn = document.getElementById('closeSellBtn');
    const form = document.getElementById('sellProductForm');

    if (trigger && backdrop) {
      trigger.addEventListener('click', () => {
        backdrop.style.display = 'flex';

        // Auto-fill farmer name from auth
        const user = window.AgriAPI?.getUser();
        const sellerInput = document.getElementById('sellSeller');
        if (user && sellerInput && !sellerInput.value) {
          sellerInput.value = `${user.name} (Farmer)`;
        }
      });
    }

    if (closeBtn && backdrop) {
      closeBtn.addEventListener('click', () => {
        backdrop.style.display = 'none';
      });
    }

    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.style.display = 'none';
      });
    }

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('sellName').value.trim();
        const category = document.getElementById('sellCategory').value;
        const price = parseFloat(document.getElementById('sellPrice').value) || 100;
        const unit = document.getElementById('sellUnit').value.trim() || 'per unit';
        const stock = parseInt(document.getElementById('sellStock').value) || 20;
        const seller = document.getElementById('sellSeller').value.trim() || 'Farmer Seller';
        const desc = document.getElementById('sellDesc').value.trim() || 'Direct from farm verified quality.';
        const image = document.getElementById('sellImage').value.trim() || getDefaultImageForCategory(category);

        const submitBtn = document.getElementById('submitSellBtn');
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting Product to AgriVanta…';
        submitBtn.disabled = true;

        try {
          if (window.AgriAPI && typeof window.AgriAPI.listProduct === 'function') {
            await window.AgriAPI.listProduct({
              name,
              category,
              description: desc,
              price,
              unit,
              stock_quantity: stock,
              seller_name: seller,
              image_url: image
            });
          }
        } catch (err) {
          console.warn('Backend list product warning:', err.message);
        }

        // Add to local frontend marketItems array dynamically
        if (window.marketItems) {
          window.marketItems.unshift({
            id: 'f_' + Date.now(),
            name: name,
            category: category,
            badge: 'Farmer Verified',
            image: image,
            desc: desc,
            price: `₹${price}`,
            unit: unit,
            rating: 5.0,
            reviews: 1,
            stock: `${stock} in Stock`
          });
          if (typeof window.renderMarket === 'function') {
            window.renderMarket();
          }
        }

        setTimeout(() => {
          submitBtn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Product Listed Successfully!';
          submitBtn.style.background = '#15803d';

          setTimeout(() => {
            backdrop.style.display = 'none';
            submitBtn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> List Product on Marketplace';
            submitBtn.style.background = '';
            submitBtn.disabled = false;
            form.reset();

            // Scroll to marketplace to see product
            document.getElementById('marketplace')?.scrollIntoView({ behavior: 'smooth' });
          }, 1000);
        }, 1000);
      });
    }
  }

  function getDefaultImageForCategory(cat) {
    switch (cat) {
      case 'seeds':
        return 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80';
      case 'fertilizers':
        return 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=600&q=80';
      case 'equipment':
        return 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=600&q=80';
      case 'organic':
      default:
        return 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=600&q=80';
    }
  }

  // ==================== ORDER TRACKING MODAL ====================
  function initTrackOrdersModal() {
    const trigger = document.getElementById('openTrackOrdersBtn');
    const backdrop = document.getElementById('trackModalBackdrop');
    const closeBtn = document.getElementById('closeTrackBtn');
    const searchBtn = document.getElementById('trackSearchBtn');
    const searchInput = document.getElementById('trackSearchInput');

    if (trigger && backdrop) {
      trigger.addEventListener('click', async () => {
        backdrop.style.display = 'flex';
        await fetchAndRenderOrders();
      });
    }

    if (closeBtn && backdrop) {
      closeBtn.addEventListener('click', () => {
        backdrop.style.display = 'none';
      });
    }

    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.style.display = 'none';
      });
    }

    if (searchBtn && searchInput) {
      searchBtn.addEventListener('click', () => {
        filterOrders(searchInput.value.trim());
      });
      searchInput.addEventListener('input', () => {
        filterOrders(searchInput.value.trim());
      });
    }
  }

  async function fetchAndRenderOrders() {
    try {
      if (window.AgriAPI && typeof window.AgriAPI.getUserOrders === 'function') {
        const serverOrders = await window.AgriAPI.getUserOrders();
        if (serverOrders && serverOrders.length) {
          userOrders = serverOrders;
          saveOrders();
        }
      }
    } catch (e) {
      console.info('Using local orders storage cache:', e.message);
    }
    renderOrdersList(userOrders);
  }

  function filterOrders(term) {
    if (!term) {
      renderOrdersList(userOrders);
      return;
    }
    const filtered = userOrders.filter(o =>
      String(o.id).includes(term) ||
      (o.shipping_address && o.shipping_address.toLowerCase().includes(term.toLowerCase()))
    );
    renderOrdersList(filtered);
  }

  function renderOrdersList(orders) {
    const wrap = document.getElementById('ordersListWrap');
    if (!wrap) return;

    if (!orders || orders.length === 0) {
      wrap.innerHTML = `
        <div class="empty-cart-state" style="padding: 40px 10px;">
          <i class="fa-solid fa-box-open"></i>
          <h4>No Orders Found</h4>
          <p>You haven't placed any marketplace orders yet. Items you purchase will appear here for tracking.</p>
        </div>
      `;
      return;
    }

    wrap.innerHTML = orders.map(order => {
      const dateStr = new Date(order.created_at).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });

      const itemsSummary = (order.items || [])
        .map(i => `${i.product_name} × ${i.quantity}`)
        .join(', ') || 'Agricultural supplies';

      const status = (order.status || 'pending').toLowerCase();

      return `
        <div class="order-tracking-card">
          <div class="otc-header">
            <div>
              <span class="otc-id">Order #${order.id}</span>
              <small style="color: #64748b; margin-left: 8px;">Placed on ${dateStr}</small>
            </div>
            <span class="otc-status-badge ${status}">${status}</span>
          </div>
          <div class="otc-body">
            <div class="otc-items-summary">
              <span><strong>Items:</strong> ${itemsSummary}</span>
              <small><strong>Delivering to:</strong> ${order.shipping_address || 'Registered Address'}</small>
            </div>
            <div class="otc-total">
              ₹${(order.total_amount || 0).toLocaleString('en-IN')}
            </div>
          </div>
          <div class="otc-timeline">
            <div class="timeline-step active">
              <span class="timeline-dot"></span>
              <span>Received</span>
            </div>
            <div class="timeline-step ${status === 'confirmed' || status === 'shipped' || status === 'delivered' ? 'active' : ''}">
              <span class="timeline-dot"></span>
              <span>Processing</span>
            </div>
            <div class="timeline-step ${status === 'shipped' || status === 'delivered' ? 'active' : ''}">
              <span class="timeline-dot"></span>
              <span>In Transit</span>
            </div>
            <div class="timeline-step ${status === 'delivered' ? 'active' : ''}">
              <span class="timeline-dot"></span>
              <span>Delivered</span>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

})();
