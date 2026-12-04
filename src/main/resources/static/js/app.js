/**
 * Product's — REST API Client & UI Controller
 * Vanilla JavaScript (ES6+), zero frameworks, 100% compliant with Spring Boot Backend.
 */

(() => {
  'use strict';

  // --- API Configuration ---
  const API_BASE = '/api/v1/products';

  // User-created categories are stored locally; product records remain in the database.
  function loadSavedCategories() {
    try {
      const saved = JSON.parse(localStorage.getItem('products.customCategories') || '[]');
      return Array.isArray(saved) ? saved.filter(value => typeof value === 'string') : [];
    } catch (_) {
      return [];
    }
  }

  // --- Application State ---
  const state = {
    allProducts: [],
    displayedProducts: [],
    activeView: 'dashboard', // 'dashboard' | 'reports' | 'lowstock'
    editingProductId: null,
    deletingProduct: null,
    isSubmitting: false,
    searchTerm: '',
    activeReportType: 'price',
    customCategories: loadSavedCategories()
  };

  // --- DOM Element References ---
  const dom = {
    // Navigation & Views
    navLinks: document.querySelectorAll('.nav-link'),
    navDashboard: document.getElementById('navDashboard'),
    navAddProduct: document.getElementById('navAddProduct'),
    navReports: document.getElementById('navReports'),
    navLowStock: document.getElementById('navLowStock'),
    promoReviewBtn: document.getElementById('promoReviewBtn'),
    promoLowStockDesc: document.getElementById('promoLowStockDesc'),
    heroViewReportsBtn: document.getElementById('heroViewReportsBtn'),
    reportsSection: document.getElementById('reportsSection'),
    seeAllLowStock: document.getElementById('seeAllLowStock'),
    seeAllTopStock: document.getElementById('seeAllTopStock'),

    // Top Bar
    searchInput: document.getElementById('searchInput'),
    chipProductCount: document.getElementById('chipProductCount'),
    btnOpenAddModal: document.getElementById('btnOpenAddModal'),

    // Layout Containers
    contentGrid: document.getElementById('contentGrid'),
    heroBanner: document.getElementById('heroBanner'),
    rightColumn: document.getElementById('rightColumn'),

    // Hero Stats
    heroHeadline: document.getElementById('heroHeadline'),
    heroCard1Title: document.getElementById('heroCard1Title'),
    heroCard2Title: document.getElementById('heroCard2Title'),
    heroCard3Title: document.getElementById('heroCard3Title'),

    // Catalog Section
    catalogSectionLabel: document.getElementById('catalogSectionLabel'),
    catalogSectionTitle: document.getElementById('catalogSectionTitle'),
    overallStockProgress: document.getElementById('overallStockProgress'),
    overallStockText: document.getElementById('overallStockText'),
    productListContainer: document.getElementById('productListContainer'),

    // Right Column Cards
    lowStockCardsContainer: document.getElementById('lowStockCardsContainer'),
    topStockCardsContainer: document.getElementById('topStockCardsContainer'),

    // Reports Tabs & Controls
    reportTabBtns: document.querySelectorAll('.report-tab-btn'),
    filterPriceBar: document.getElementById('filterPriceBar'),
    filterCategoryBar: document.getElementById('filterCategoryBar'),
    filterTopStockBar: document.getElementById('filterTopStockBar'),
    repMinPriceInput: document.getElementById('repMinPriceInput'),
    repCategoryInput: document.getElementById('repCategoryInput'),
    repLimitInput: document.getElementById('repLimitInput'),
    btnFilterPrice: document.getElementById('btnFilterPrice'),
    btnFilterCategory: document.getElementById('btnFilterCategory'),
    btnFilterTopStock: document.getElementById('btnFilterTopStock'),

    // Add / Edit Drawer
    drawer: document.getElementById('productDrawer'),
    drawerBackdrop: document.getElementById('drawerBackdrop'),
    drawerHeading: document.getElementById('drawerHeading'),
    btnCloseDrawer: document.getElementById('btnCloseDrawer'),
    btnCancelDrawer: document.getElementById('btnCancelDrawer'),
    productForm: document.getElementById('productForm'),
    formProductId: document.getElementById('formProductId'),
    formProductName: document.getElementById('formProductName'),
    formCategory: document.getElementById('formCategory'),
    formPrice: document.getElementById('formPrice'),
    formQuantity: document.getElementById('formQuantity'),
    btnSaveProduct: document.getElementById('btnSaveProduct'),

    // Field Error Containers
    errProductName: document.getElementById('errProductName'),
    errCategory: document.getElementById('errCategory'),
    errPrice: document.getElementById('errPrice'),
    errQuantity: document.getElementById('errQuantity'),

    // Delete Modal
    deleteModalBackdrop: document.getElementById('deleteModalBackdrop'),
    deleteModalMessage: document.getElementById('deleteModalMessage'),
    btnCancelDelete: document.getElementById('btnCancelDelete'),
    btnConfirmDelete: document.getElementById('btnConfirmDelete'),

    // Toast Container
    toastContainer: document.getElementById('toastContainer')
  };

  // ============================================================================
  // 1. API Service Layer (fetch)
  // ============================================================================

  const api = {
    // GET /api/v1/products
    async getAll() {
      const res = await fetch(API_BASE);
      if (!res.ok) throw await parseApiError(res);
      return res.json();
    },

    // GET /api/v1/products/{id}
    async getById(id) {
      const res = await fetch(`${API_BASE}/${id}`);
      if (!res.ok) throw await parseApiError(res);
      return res.json();
    },

    // POST /api/v1/products
    async create(product) {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      });
      if (!res.ok) throw await parseApiError(res);
      return res.json();
    },

    // PUT /api/v1/products/{id}
    async update(id, product) {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      });
      if (!res.ok) throw await parseApiError(res);
      return res.json();
    },

    // DELETE /api/v1/products/{id}
    async delete(id) {
      const res = await fetch(`${API_BASE}/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw await parseApiError(res);
      return true;
    },

    // GET /api/v1/products/reports/price?minPrice={minPrice}
    async getReportByPrice(minPrice) {
      const params = new URLSearchParams({ minPrice });
      const res = await fetch(`${API_BASE}/reports/price?${params}`);
      if (!res.ok) throw await parseApiError(res);
      return res.json();
    },

    // GET /api/v1/products/reports/category?category={category}
    async getReportByCategory(category) {
      const params = new URLSearchParams({ category });
      const res = await fetch(`${API_BASE}/reports/category?${params}`);
      if (!res.ok) throw await parseApiError(res);
      return res.json();
    },

    // GET /api/v1/products/reports/top-stock?limit={limit}
    async getReportByTopStock(limit) {
      const params = new URLSearchParams({ limit });
      const res = await fetch(`${API_BASE}/reports/top-stock?${params}`);
      if (!res.ok) throw await parseApiError(res);
      return res.json();
    }
  };

  async function parseApiError(response) {
    try {
      const data = await response.json();
      return {
        status: response.status,
        message: data.message || 'An error occurred',
        fieldErrors: data.fieldErrors || null,
        error: data.error || 'Server Error'
      };
    } catch (_) {
      return {
        status: response.status,
        message: response.statusText || 'Network request failed',
        fieldErrors: null
      };
    }
  }

  // ============================================================================
  // 2. Data Fetching & Sync
  // ============================================================================

  async function loadInitialData() {
    renderLoadingState();
    try {
      const products = await api.getAll();
      state.allProducts = products;
      populateCategoryOptions();
      applyViewFilter();
      renderStatsAndSummary();
      renderRightColumnCards();
    } catch (err) {
      renderErrorState(err.message || 'Unable to connect to database. Ensure MySQL and Spring Boot are running.');
      showToast(err.message || 'Error connecting to REST API', true);
    }
  }

  // ============================================================================
  // 3. UI Rendering & DOM Generation (No raw innerHTML with user data)
  // ============================================================================

  function applyViewFilter() {
    let filtered = [...state.allProducts];

    // Filter by view
    if (state.activeView === 'lowstock') {
      filtered = filtered.filter(p => p.quantity < 10);
      dom.catalogSectionLabel.textContent = 'Filtered view';
      dom.catalogSectionTitle.textContent = 'Low stock products (< 10 units)';
    } else if (state.activeView === 'reports') {
      dom.catalogSectionLabel.textContent = 'Reports engine';
      dom.catalogSectionTitle.textContent = 'Report query results';
    } else {
      dom.catalogSectionLabel.textContent = 'Catalog inventory';
      dom.catalogSectionTitle.textContent = 'All products';
    }

    // Filter by search keyword
    if (state.searchTerm) {
      const term = state.searchTerm.toLowerCase();
      filtered = filtered.filter(p =>
        (p.productName && p.productName.toLowerCase().includes(term)) ||
        (p.category && p.category.toLowerCase().includes(term))
      );
    }

    state.displayedProducts = filtered;
    renderProductList(filtered);
  }

  function renderProductList(products) {
    dom.productListContainer.innerHTML = '';

    if (!products || products.length === 0) {
      renderEmptyState(
        state.searchTerm
          ? `No products match "${escapeHtml(state.searchTerm)}"`
          : state.activeView === 'lowstock'
          ? 'No low stock products! All items are at or above 10 units.'
          : 'No products in catalog yet. Click "+ Add Product" to add your first item.'
      );
      return;
    }

    // Find highest quantity for proportional progress bars
    const maxQty = Math.max(...state.allProducts.map(p => p.quantity || 0), 1);

    products.forEach(product => {
      const row = createProductRowElement(product, maxQty);
      dom.productListContainer.appendChild(row);
    });
  }

  function createProductRowElement(product, maxQty) {
    const row = document.createElement('div');
    row.className = 'product-row';

    const isLow = product.quantity < 10;
    const progressPercent = Math.min(Math.round((product.quantity / maxQty) * 100), 100);

    // 1. Icon Box
    const iconBox = document.createElement('div');
    iconBox.className = 'product-icon-box';
    iconBox.innerHTML = `
      <svg viewBox="0 0 24 24">
        <rect x="2" y="4" width="20" height="16" rx="2"></rect>
        <line x1="6" y1="8" x2="6.01" y2="8"></line>
        <line x1="10" y1="8" x2="10.01" y2="8"></line>
        <line x1="14" y1="8" x2="14.01" y2="8"></line>
        <line x1="18" y1="8" x2="18.01" y2="8"></line>
        <line x1="6" y1="12" x2="6.01" y2="12"></line>
        <line x1="18" y1="12" x2="18.01" y2="12"></line>
        <line x1="9" y1="16" x2="15" y2="16"></line>
      </svg>
      <div class="icon-check-badge">
        <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
      </div>
    `;

    // 2. Info (Name + Category)
    const info = document.createElement('div');
    info.className = 'product-info';
    
    const nameEl = document.createElement('div');
    nameEl.className = 'product-name';
    nameEl.textContent = product.productName;
    nameEl.title = product.productName;

    const catEl = document.createElement('div');
    catEl.className = 'product-category';
    catEl.textContent = product.category;

    info.appendChild(nameEl);
    info.appendChild(catEl);

    // 3. Stock Meter
    const stockMeter = document.createElement('div');
    stockMeter.className = 'product-stock-meter';

    const labelDiv = document.createElement('div');
    labelDiv.className = 'stock-meter-label';
    labelDiv.innerHTML = `
      <span>Stock</span>
      <strong style="${isLow ? 'color: #9c6c08;' : ''}">${product.quantity} units ${isLow ? '(Low)' : ''}</strong>
    `;

    const track = document.createElement('div');
    track.className = 'stock-meter-track';
    const fill = document.createElement('div');
    fill.className = `stock-meter-fill ${isLow ? 'low' : ''}`;
    fill.style.width = `${progressPercent}%`;
    track.appendChild(fill);

    stockMeter.appendChild(labelDiv);
    stockMeter.appendChild(track);

    // 4. Price
    const priceEl = document.createElement('div');
    priceEl.className = 'product-price';
    priceEl.textContent = formatCurrency(product.price);

    // 5. Actions (Edit & Delete)
    const actions = document.createElement('div');
    actions.className = 'product-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'action-btn';
    editBtn.title = 'Edit Product';
    editBtn.setAttribute('aria-label', `Edit ${product.productName}`);
    editBtn.innerHTML = `
      <svg viewBox="0 0 24 24">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
      </svg>
    `;
    editBtn.addEventListener('click', () => handleEditClick(product));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'action-btn delete';
    deleteBtn.title = 'Delete Product';
    deleteBtn.setAttribute('aria-label', `Delete ${product.productName}`);
    deleteBtn.innerHTML = `
      <svg viewBox="0 0 24 24">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      </svg>
    `;
    deleteBtn.addEventListener('click', () => openDeleteModal(product));

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    // Assemble row
    row.appendChild(iconBox);
    row.appendChild(info);
    row.appendChild(stockMeter);
    row.appendChild(priceEl);
    row.appendChild(actions);

    return row;
  }

  // --- Dynamic Stats & Hero Computation ---
  function renderStatsAndSummary() {
    const totalCount = state.allProducts.length;
    const lowStockItems = state.allProducts.filter(p => p.quantity < 10);
    const lowStockCount = lowStockItems.length;

    // Determine Top Category by item frequency
    const categoryCounts = {};
    state.allProducts.forEach(p => {
      if (p.category) {
        categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
      }
    });

    let topCategory = '—';
    let highestCount = 0;
    for (const [cat, count] of Object.entries(categoryCounts)) {
      if (count > highestCount) {
        highestCount = count;
        topCategory = cat;
      }
    }

    // Overall stock health percentage
    const healthyCount = totalCount - lowStockCount;
    const healthPercent = totalCount > 0 ? Math.round((healthyCount / totalCount) * 100) : 0;

    // Update Topbar Chip
    dom.chipProductCount.textContent = `${totalCount} ${totalCount === 1 ? 'Product' : 'Products'} in Stock`;

    // Update Hero Headline
    dom.heroHeadline.textContent = `You have ${totalCount} ${totalCount === 1 ? 'product' : 'products'} in stock`;

    // Update 3 Tall Hero Cards
    dom.heroCard1Title.innerHTML = `Total<br>Catalog: ${totalCount}`;
    dom.heroCard2Title.innerHTML = `Low<br>Stock (${lowStockCount})`;
    dom.heroCard3Title.innerHTML = `Top Category<br>${escapeHtml(topCategory)}`;

    // Update Sidebar Promo Card
    dom.promoLowStockDesc.textContent = lowStockCount > 0
      ? `${lowStockCount} ${lowStockCount === 1 ? 'item is' : 'items are'} currently below the 10-unit minimum threshold.`
      : 'All inventory items are currently well-stocked above 10 units.';

    // Update Catalog Section Progress Bar
    dom.overallStockProgress.style.width = `${healthPercent}%`;
    dom.overallStockText.textContent = `${healthPercent}% Stocked`;
  }

  // --- Right Column Cards ("Scheduled" Style) ---
  function renderRightColumnCards() {
    // 1. Low Stock Deck (< 10 units)
    dom.lowStockCardsContainer.innerHTML = '';
    const lowStockItems = state.allProducts
      .filter(p => p.quantity < 10)
      .sort((a, b) => a.quantity - b.quantity)
      .slice(0, 4);

    if (lowStockItems.length === 0) {
      dom.lowStockCardsContainer.innerHTML = `
        <div class="info-card" style="padding: 12px; text-align: center; color: var(--text-muted); font-size: 12px;">
          No low stock warnings. All items &ge; 10 units.
        </div>
      `;
    } else {
      lowStockItems.forEach(item => {
        const isCritical = item.quantity <= 3;
        const card = document.createElement('div');
        card.className = 'info-card';
        card.innerHTML = `
          <div class="info-card-header">
            <div>
              <div class="info-card-title">${escapeHtml(item.productName)}</div>
              <div class="info-card-sub">Stock: ${item.quantity} ${item.quantity === 1 ? 'unit' : 'units'} left</div>
            </div>
          </div>
          <span class="pill-tag">
            <span class="pill-dot ${isCritical ? 'dot-coral' : 'dot-yellow'}"></span>
            <span>${isCritical ? 'Critical' : 'Low Stock'}</span>
          </span>
        `;
        card.addEventListener('click', () => {
          state.searchTerm = item.productName;
          dom.searchInput.value = item.productName;
          applyViewFilter();
        });
        dom.lowStockCardsContainer.appendChild(card);
      });
    }

    // 2. Top Stocked Deck
    dom.topStockCardsContainer.innerHTML = '';
    const topStockItems = [...state.allProducts]
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 4);

    if (topStockItems.length === 0) {
      dom.topStockCardsContainer.innerHTML = `
        <div class="info-card" style="padding: 12px; text-align: center; color: var(--text-muted); font-size: 12px;">
          No inventory items available.
        </div>
      `;
    } else {
      topStockItems.forEach(item => {
        const card = document.createElement('div');
        card.className = 'info-card';
        card.innerHTML = `
          <div class="info-card-header">
            <div>
              <div class="info-card-title">${escapeHtml(item.productName)}</div>
              <div class="info-card-sub">Stock: ${item.quantity} units available</div>
            </div>
          </div>
        `;
        card.addEventListener('click', () => {
          state.searchTerm = item.productName;
          dom.searchInput.value = item.productName;
          applyViewFilter();
        });
        dom.topStockCardsContainer.appendChild(card);
      });
    }
  }

  // --- Loading / Empty / Error Views ---
  function renderLoadingState() {
    dom.productListContainer.innerHTML = `
      <div class="state-message-box">
        <div class="spinner"></div>
        <div class="state-message-title">Loading product catalog...</div>
        <div class="state-message-desc">Connecting to Spring Boot REST API at /api/v1/products</div>
      </div>
    `;
  }

  function renderEmptyState(message) {
    dom.productListContainer.innerHTML = `
      <div class="state-message-box">
        <div class="state-message-icon">
          <svg viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>
        </div>
        <div class="state-message-title">No Products Found</div>
        <div class="state-message-desc">${escapeHtml(message)}</div>
        ${state.searchTerm || state.activeView !== 'dashboard' ? '<button class="btn-reset-filter" id="btnResetFilter">Reset View</button>' : ''}
      </div>
    `;

    document.getElementById('btnResetFilter')?.addEventListener('click', () => {
      state.searchTerm = '';
      dom.searchInput.value = '';
      setActiveNav('dashboard');
    });
  }

  function renderErrorState(message) {
    dom.productListContainer.innerHTML = `
      <div class="state-message-box">
        <div class="state-message-icon" style="background-color: #fde8e5;">
          <svg style="stroke: #d14936;" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
        </div>
        <div class="state-message-title">Connection Error</div>
        <div class="state-message-desc">${escapeHtml(message)}</div>
        <button class="btn-reset-filter" id="btnRetryFetch">Retry Connection</button>
      </div>
    `;

    document.getElementById('btnRetryFetch')?.addEventListener('click', loadInitialData);
  }

  // ============================================================================
  // 4. Drawer & Form Management (Add / Edit)
  // ============================================================================

  // Populate category suggestions from defaults, saved custom values and inventory.
  // A text + datalist control supports both quick selection and new categories.
  function populateCategoryOptions(selectedCategory = '') {
    const defaultCategories = [
      'Accessories', 'Beauty & Personal Care', 'Books', 'Clothing', 'Electronics',
      'Furniture', 'Groceries', 'Home & Kitchen', 'Office Supplies', 'Sports', 'Other'
    ];
    const inventoryCategories = state.allProducts
      .map(product => (product.category || '').trim()).filter(Boolean);
    const all = [...defaultCategories, ...state.customCategories, ...inventoryCategories, selectedCategory]
      .filter(Boolean);
    const unique = new Map();
    all.forEach(category => {
      const clean = category.trim();
      if (clean) unique.set(clean.toLocaleLowerCase(), clean);
    });

    const datalist = document.getElementById('categoryOptions');
    datalist.replaceChildren();
    [...unique.values()].sort((a, b) => a.localeCompare(b)).forEach(category => {
      const option = document.createElement('option');
      option.value = category;
      datalist.appendChild(option);
    });
    if (selectedCategory) dom.formCategory.value = selectedCategory;
  }

  function rememberCategory(category) {
    const clean = category.trim().replace(/\s+/g, ' ');
    if (!clean) return;
    const exists = state.customCategories.some(item => item.toLocaleLowerCase() === clean.toLocaleLowerCase());
    if (!exists) {
      state.customCategories.push(clean);
      try {
        localStorage.setItem('products.customCategories', JSON.stringify(state.customCategories));
      } catch (_) {
        showToast('Category saved for this session only; browser storage is unavailable.', true);
      }
    }
  }

  function openDrawer(mode = 'add', product = null) {
    clearFormErrors();
    dom.productForm.reset();
    populateCategoryOptions();

    if (mode === 'edit' && product) {
      state.editingProductId = product.productId;
      dom.drawerHeading.textContent = 'Edit Product';
      dom.formProductId.value = product.productId;
      dom.formProductName.value = product.productName || '';
      populateCategoryOptions(product.category || '');
      dom.formPrice.value = product.price !== undefined ? product.price : '';
      dom.formQuantity.value = product.quantity !== undefined ? product.quantity : '';
    } else {
      state.editingProductId = null;
      dom.drawerHeading.textContent = 'Add New Product';
      dom.formProductId.value = '';
    }

    dom.drawer.classList.add('open');
    dom.drawerBackdrop.classList.add('open');
    setTimeout(() => dom.formProductName.focus(), 150);
  }

  function closeDrawer() {
    dom.drawer.classList.remove('open');
    dom.drawerBackdrop.classList.remove('open');
    dom.productForm.reset();
    state.editingProductId = null;
    clearFormErrors();
    if (state.activeView === 'addproduct') {
      setActiveNav('dashboard');
    }
  }

  function clearFormErrors() {
    ['ProductName', 'Category', 'Price', 'Quantity'].forEach(field => {
      const errEl = dom[`err${field}`];
      if (errEl) errEl.textContent = '';
      const inputEl = dom[`form${field}`];
      if (inputEl) inputEl.classList.remove('invalid');
    });
  }

  function displayFormErrors(fieldErrors) {
    clearFormErrors();
    if (!fieldErrors) return;

    for (const [key, msg] of Object.entries(fieldErrors)) {
      const capitalized = key.charAt(0).toUpperCase() + key.slice(1);
      const errEl = dom[`err${capitalized}`];
      const inputEl = dom[`form${capitalized}`];

      if (errEl) errEl.textContent = msg;
      if (inputEl) {
        inputEl.classList.add('invalid');
        inputEl.focus();
      }
    }
  }

  async function handleEditClick(product) {
    try {
      // Fetch fresh data from backend GET /api/v1/products/{id}
      const fresh = await api.getById(product.productId);
      openDrawer('edit', fresh);
    } catch (err) {
      showToast(err.message || 'Could not fetch product details', true);
      openDrawer('edit', product);
    }
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    if (state.isSubmitting) return;

    clearFormErrors();

    // Client-side quick validation before dispatch
    const payload = {
      productName: dom.formProductName.value.trim(),
      category: dom.formCategory.value.trim(),
      price: parseFloat(dom.formPrice.value),
      quantity: parseInt(dom.formQuantity.value, 10)
    };

    // Keep payload clean if empty
    if (isNaN(payload.price)) payload.price = null;
    if (isNaN(payload.quantity)) payload.quantity = null;

    const clientErrors = {};
    if (!payload.productName) clientErrors.productName = 'Product name is required.';
    else if (!/^[\p{L}]+(?: [\p{L}]+)*$/u.test(payload.productName)) clientErrors.productName = 'Use letters and spaces only. Numbers and special characters are not allowed.';
    else if (payload.productName.length > 100) clientErrors.productName = 'Product name must be 100 characters or fewer.';
    if (!payload.category) clientErrors.category = 'Choose or enter a category.';
    else if (payload.category.length > 60) clientErrors.category = 'Category must be 60 characters or fewer.';
    if (payload.price === null || payload.price <= 0) clientErrors.price = 'Enter a price greater than ₹0.';
    if (payload.quantity === null || payload.quantity < 0 || !Number.isInteger(payload.quantity)) clientErrors.quantity = 'Enter a whole quantity of 0 or more.';
    if (Object.keys(clientErrors).length) {
      displayFormErrors(clientErrors);
      showToast('Please correct the highlighted fields.', true);
      return;
    }
    payload.productName = payload.productName.replace(/\s+/g, ' ');
    payload.category = payload.category.replace(/\s+/g, ' ');

    setSubmitting(true);

    try {
      if (state.editingProductId) {
        // PUT /api/v1/products/{id}
        const updated = await api.update(state.editingProductId, payload);
        rememberCategory(updated.category);
        showToast(`Updated "${updated.productName}" successfully!`);
      } else {
        // POST /api/v1/products
        const created = await api.create(payload);
        rememberCategory(created.category);
        showToast('Product added successfully!');
      }

      closeDrawer();
      await loadInitialData(); // Refresh list & metrics
    } catch (err) {
      if (err.fieldErrors) {
        displayFormErrors(err.fieldErrors);
        showToast(err.message || 'Please fix the validation errors.', true);
      } else {
        showToast(err.message || 'Error saving product.', true);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function setSubmitting(submitting) {
    state.isSubmitting = submitting;
    dom.btnSaveProduct.disabled = submitting;
    dom.btnSaveProduct.textContent = submitting ? 'Saving...' : 'Save Product';
  }

  // ============================================================================
  // 5. Delete Product with Confirmation Modal
  // ============================================================================

  function openDeleteModal(product) {
    state.deletingProduct = product;
    dom.deleteModalMessage.textContent = `Are you sure you want to delete "${product.productName}" (ID: ${product.productId})? This action cannot be undone.`;
    dom.deleteModalBackdrop.classList.add('open');
    dom.btnConfirmDelete.focus();
  }

  function closeDeleteModal() {
    state.deletingProduct = null;
    dom.deleteModalBackdrop.classList.remove('open');
  }

  async function handleConfirmDelete() {
    if (!state.deletingProduct || state.isSubmitting) return;

    const { productId, productName } = state.deletingProduct;
    dom.btnConfirmDelete.disabled = true;
    dom.btnConfirmDelete.textContent = 'Deleting...';

    try {
      await api.delete(productId);
      showToast('Product deleted successfully!');
      closeDeleteModal();
      await loadInitialData();
    } catch (err) {
      showToast(err.message || 'Failed to delete product', true);
    } finally {
      dom.btnConfirmDelete.disabled = false;
      dom.btnConfirmDelete.textContent = 'Delete Product';
    }
  }

  // ============================================================================
  // 6. Reports View & Filtering
  // ============================================================================

  function switchReportTab(reportType) {
    state.activeReportType = reportType;
    dom.reportTabBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.report === reportType);
    });

    dom.filterPriceBar.style.display = reportType === 'price' ? 'flex' : 'none';
    dom.filterCategoryBar.style.display = reportType === 'category' ? 'flex' : 'none';
    dom.filterTopStockBar.style.display = reportType === 'topstock' ? 'flex' : 'none';
  }

  async function handlePriceReport() {
    const minPriceVal = dom.repMinPriceInput.value;
    if (minPriceVal === '' || parseFloat(minPriceVal) < 0) {
      showToast('Please enter a valid minimum price (>= 0.00)', true);
      dom.repMinPriceInput.focus();
      return;
    }

    dom.btnFilterPrice.disabled = true;
    renderLoadingState();
    try {
      const results = await api.getReportByPrice(minPriceVal);
      dom.catalogSectionLabel.textContent = 'Report: Price filter';
      dom.catalogSectionTitle.textContent = `Products with price \u2265 \u20B9${parseFloat(minPriceVal).toFixed(2)}`;
      renderProductList(results);
      showToast(`Found ${results.length} products meeting price threshold.`);
    } catch (err) {
      showToast(err.message || 'Failed to generate price report', true);
    } finally {
      dom.btnFilterPrice.disabled = false;
    }
  }

  async function handleCategoryReport() {
    const catVal = dom.repCategoryInput.value.trim();
    if (!catVal) {
      showToast('Please enter a category to filter by.', true);
      dom.repCategoryInput.focus();
      return;
    }

    dom.btnFilterCategory.disabled = true;
    renderLoadingState();
    try {
      const results = await api.getReportByCategory(catVal);
      dom.catalogSectionLabel.textContent = 'Report: Category filter';
      dom.catalogSectionTitle.textContent = `Category: "${catVal}" (${results.length} found)`;
      renderProductList(results);
      showToast(`Found ${results.length} products in category "${catVal}".`);
    } catch (err) {
      showToast(err.message || 'Failed to generate category report', true);
    } finally {
      dom.btnFilterCategory.disabled = false;
    }
  }

  async function handleTopStockReport() {
    const limitVal = parseInt(dom.repLimitInput.value, 10);
    if (isNaN(limitVal) || limitVal <= 0) {
      showToast('Please enter a valid top stock limit (> 0).', true);
      dom.repLimitInput.focus();
      return;
    }

    dom.btnFilterTopStock.disabled = true;
    renderLoadingState();
    try {
      const results = await api.getReportByTopStock(limitVal);
      dom.catalogSectionLabel.textContent = 'Report: Top stocked';
      dom.catalogSectionTitle.textContent = `Top ${limitVal} stocked products`;
      renderProductList(results);
      showToast(`Loaded top ${results.length} stock products.`);
    } catch (err) {
      showToast(err.message || 'Failed to retrieve top stock items', true);
    } finally {
      dom.btnFilterTopStock.disabled = false;
    }
  }

  // ============================================================================
  // 7. Navigation & View Toggling
  // ============================================================================

  function setActiveNav(selectedNav) {
    state.activeView = selectedNav;

    dom.navLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.nav === selectedNav);
    });

    const isDashboard = selectedNav === 'dashboard';

    // The side panel (Low Stock & Top Stocked) is displayed in Dashboard ONLY
    if (dom.rightColumn) {
      dom.rightColumn.classList.toggle('view-hidden', !isDashboard);
    }

    if (dom.contentGrid) {
      dom.contentGrid.classList.toggle('single-column', !isDashboard);
    }

    if (dom.heroBanner) {
      dom.heroBanner.classList.toggle('view-hidden', !isDashboard);
    }

    if (selectedNav === 'reports') {
      dom.reportsSection.classList.add('active');
      dom.reportsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
      dom.reportsSection.classList.remove('active');
    }

    if (selectedNav === 'addproduct') {
      openDrawer('add');
    }

    applyViewFilter();
  }

  // ============================================================================
  // 8. Utility Functions
  // ============================================================================

  function showToast(message, isError = false) {
    const toast = document.createElement('div');
    toast.className = `toast ${isError ? 'error' : ''}`;
    toast.textContent = message;

    dom.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  function formatCurrency(val) {
    if (val === undefined || val === null || isNaN(val)) return '\u20B90.00';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(val);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ============================================================================
  // 9. Event Listeners Initialization
  // ============================================================================

  function bindEvents() {
    // Navigation
    dom.navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const target = link.dataset.nav;
        if (target) {
          e.preventDefault();
          setActiveNav(target);
        }
      });
    });

    dom.btnOpenAddModal.addEventListener('click', () => setActiveNav('addproduct'));
    dom.heroViewReportsBtn.addEventListener('click', () => setActiveNav('reports'));
    dom.promoReviewBtn.addEventListener('click', () => setActiveNav('lowstock'));
    dom.seeAllLowStock.addEventListener('click', () => setActiveNav('lowstock'));
    dom.seeAllTopStock.addEventListener('click', () => {
      setActiveNav('reports');
      switchReportTab('topstock');
    });

    // Drawer Controls
    dom.btnCloseDrawer.addEventListener('click', closeDrawer);
    dom.btnCancelDrawer.addEventListener('click', closeDrawer);
    dom.drawerBackdrop.addEventListener('click', closeDrawer);
    dom.productForm.addEventListener('submit', handleFormSubmit);
    dom.formProductName.addEventListener('input', (event) => {
      // Keep letters and spaces only; normalize repeated spaces while typing.
      const input = event.currentTarget;
      const cleaned = input.value.replace(/[^\p{L} ]/gu, '').replace(/ {2,}/g, ' ');
      if (input.value !== cleaned) input.value = cleaned;
      if (dom.errProductName.textContent) {
        dom.errProductName.textContent = '';
        input.classList.remove('invalid');
      }
    });

    // Delete Modal Controls
    dom.btnCancelDelete.addEventListener('click', closeDeleteModal);
    dom.deleteModalBackdrop.addEventListener('click', (e) => {
      if (e.target === dom.deleteModalBackdrop) closeDeleteModal();
    });
    dom.btnConfirmDelete.addEventListener('click', handleConfirmDelete);

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (dom.drawer.classList.contains('open')) closeDrawer();
        if (dom.deleteModalBackdrop.classList.contains('open')) closeDeleteModal();
      }
    });

    // Search Input
    dom.searchInput.addEventListener('input', (e) => {
      state.searchTerm = e.target.value.trim();
      applyViewFilter();
    });

    // Reports Tabs
    dom.reportTabBtns.forEach(btn => {
      btn.addEventListener('click', () => switchReportTab(btn.dataset.report));
    });

    // Report Actions
    dom.btnFilterPrice.addEventListener('click', handlePriceReport);
    dom.btnFilterCategory.addEventListener('click', handleCategoryReport);
    dom.btnFilterTopStock.addEventListener('click', handleTopStockReport);

    // Enter key triggers on report inputs
    dom.repMinPriceInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handlePriceReport();
    });
    dom.repCategoryInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleCategoryReport();
    });
    dom.repLimitInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleTopStockReport();
    });
  }

  // --- Start Application ---
  bindEvents();
  loadInitialData();

})();
