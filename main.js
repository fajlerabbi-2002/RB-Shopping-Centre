const products = [
  {id:1,name:'Classic Panjabi',category:'Panjabi',price:999,image:'images/Panjabi.png',description:'A premium cotton Panjabi designed for elegant everyday style and comfortable wear.'},
  {id:2,name:'Formal Shirt',category:'Shirt',price:888,image:'images/Shirt.png',description:'Sharp and polished formal shirt for office wear, meetings, and smart events.'},
  {id:3,name:'Graphic T-Shirt',category:'T-Shirt',price:499,image:'images/T-Shirt.png',description:'Soft, casual graphic tee for daily use with a modern streetwear-inspired look.'},
  {id:4,name:'Traditional Burkha',category:'Burkha',price:2199,image:'images/Burkha.png',description:'Traditional Burkha crafted with graceful flow and modest elegance for special occasions.'},
  {id:5,name:'Silk Saree',category:'Saree',price:1499,image:'images/Saree.png',description:'Lustrous silk saree with rich texture and graceful drape for festive elegance.'},
  {id:6,name:'Running Shoes',category:'Shoes',price:899,image:'images/Shoes.png',description:'Comfort-focused running shoes with durable grip and cushioned support for active days.'},
  {id:7,name:'Casual Pant',category:'Pant',price:2420,image:'images/Pant.png',description:'Tailored casual pant offering premium comfort, flexibility, and versatile styling.'},
  {id:8,name:'Blazer Special',category:'Blazer',price:1699,image:'images/Blazer.png',description:'Structured blazer with a refined silhouette for formal events and sharper dressing.'}
];

const productsEl = document.getElementById('products');
const categoriesEl = document.getElementById('product-categories');
const searchEl = document.getElementById('search-products');
const yearEl = document.getElementById('year');
const loginButton = document.getElementById('loginButton');
const adminButton = document.getElementById('adminButton');
const userMenuWrapper = document.getElementById('userMenuWrapper');
const userMenuButton = document.getElementById('userMenuButton');
const logoutButton = document.getElementById('logoutButton');
const profileButton = document.getElementById('profileButton');
const orderButton = document.getElementById('orderButton');
const authModal = document.getElementById('authModal');
const profileModal = document.getElementById('profileModal');
const orderModal = document.getElementById('orderModal');
const adminModal = document.getElementById('adminModal');
const authClose = document.querySelector('.auth-close');
const profileClose = document.querySelector('.profile-close');
const orderClose = document.querySelector('.order-close');
const adminClose = document.querySelector('.admin-close');
const loginForm = document.getElementById('loginForm');
const profileForm = document.getElementById('profileForm');
const orderForm = document.getElementById('orderForm');
const adminForm = document.getElementById('adminForm');
const productDetailModal = document.getElementById('productDetailModal');
const productDetailClose = document.querySelector('.product-detail-close');
const productDetailImage = document.getElementById('productDetailImage');
const productDetailTitle = document.getElementById('productDetailTitle');
const productDetailCategory = document.getElementById('productDetailCategory');
const productDetailPrice = document.getElementById('productDetailPrice');
const productDetailDesc = document.getElementById('productDetailDescription');
const productBuyTrigger = document.querySelector('.product-buy-trigger');
const authMessage = document.getElementById('authMessage');
const profileMessage = document.getElementById('profileMessage');
const orderMessage = document.getElementById('orderMessage');
const adminMessage = document.getElementById('adminMessage');
const adminDashboard = document.getElementById('adminDashboard');
const adminOrdersSection = document.getElementById('adminOrdersSection');
const adminOrdersList = document.getElementById('adminOrdersList');
const adminOrdersCount = document.getElementById('adminOrdersCount');
const adminTotalOrders = document.getElementById('adminTotalOrders');
const adminTotalRevenue = document.getElementById('adminTotalRevenue');
const adminCustomerCount = document.getElementById('adminCustomerCount');
const adminLatestOrder = document.getElementById('adminLatestOrder');
const adminDashboardLogout = document.getElementById('adminDashboardLogout');
const authSubmitButton = document.getElementById('authSubmitButton');
const createAccountToggle = document.getElementById('createAccountToggle');
const authPromptText = document.getElementById('authPromptText');
const nameField = document.getElementById('nameField');
const fullNameInput = document.getElementById('fullName');
const profileName = document.getElementById('profileName');
const profileContact = document.getElementById('profileContact');
const profileEmail = document.getElementById('profileEmail');
const orderProduct = document.getElementById('orderProduct');
const orderQuantity = document.getElementById('orderQuantity');
const orderAddress = document.getElementById('orderAddress');
const orderTabs = document.querySelectorAll('.order-tab');
const orderContents = document.querySelectorAll('.order-content');
const userState = {
  name: 'User',
  contact: '',
  email: ''
};
let isSignupMode = false;
let selectedProductForDetail = null;
const API_BASE_URL = 'http://localhost:3000/api';

const STORAGE_KEYS = {
  users: 'rb_shop_users',
  orders: 'rb_shop_orders',
  currentUser: 'rb_shop_current_user'
};

async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, data };
  } catch (error) {
    console.warn(`API request failed for ${endpoint}:`, error);
    return { ok: false, status: 0, data: { message: 'API unavailable.' } };
  }
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    console.error(`Failed to read ${key}:`, error);
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Failed to write ${key}:`, error);
  }
}

function ensureDefaultData() {
  const users = readStorage(STORAGE_KEYS.users, []);
  const adminExists = users.some(user => user.email === 'admin@rbshop.com' && user.role === 'admin');

  if (!adminExists) {
    users.unshift({
      id: 'admin-1',
      name: 'Admin',
      email: 'admin@rbshop.com',
      password: 'admin123',
      contact: '',
      role: 'admin'
    });
    writeStorage(STORAGE_KEYS.users, users);
  }

  return users;
}

function getUsers() {
  return ensureDefaultData();
}

function saveUsers(users) {
  writeStorage(STORAGE_KEYS.users, users);
}

function getCurrentUser() {
  return readStorage(STORAGE_KEYS.currentUser, null);
}

function saveCurrentUser(user) {
  writeStorage(STORAGE_KEYS.currentUser, user);
}

function getOrders() {
  return readStorage(STORAGE_KEYS.orders, []);
}

function saveOrders(orders) {
  writeStorage(STORAGE_KEYS.orders, orders);
}

function renderPaymentHistory() {
  const paymentList = document.querySelector('.payment-list');
  if (!paymentList) return;

  const currentUser = getCurrentUser();
  const allOrders = getOrders();
  const visibleOrders = currentUser && currentUser.role === 'admin'
    ? allOrders
    : allOrders.filter(order => order.userEmail === currentUser?.email);

  if (!visibleOrders.length) {
    paymentList.innerHTML = `
      <div class="payment-item empty-order">
        <div>
          <strong>No orders yet</strong>
          <span>Your payment history will appear here.</span>
        </div>
      </div>
    `;
    return;
  }

  paymentList.innerHTML = visibleOrders.map((order) => `
    <div class="payment-item">
      <div>
        <strong>Order #${order.id}</strong>
        <span>${order.product}</span>
      </div>
      <span class="payment-amount">৳${Number(order.total || 0).toLocaleString('en-US')}</span>
    </div>
  `).join('');
}

async function loadAdminOrders() {
  if (!adminOrdersList) return;

  const currentUser = getCurrentUser();
  if (!currentUser || currentUser.role !== 'admin') {
    if (adminDashboard) adminDashboard.hidden = true;
    if (adminForm) adminForm.hidden = false;
    if (adminOrdersSection) adminOrdersSection.hidden = true;
    adminOrdersList.innerHTML = '';
    adminOrdersCount.textContent = '0';
    if (adminTotalOrders) adminTotalOrders.textContent = '0';
    if (adminTotalRevenue) adminTotalRevenue.textContent = '৳0';
    if (adminCustomerCount) adminCustomerCount.textContent = '0';
    if (adminLatestOrder) adminLatestOrder.textContent = '—';
    return;
  }

  const apiResult = await apiRequest('/orders?role=admin');
  const orders = apiResult.ok && Array.isArray(apiResult.data?.orders)
    ? apiResult.data.orders
    : getOrders();

  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const uniqueCustomers = new Set(orders.map(order => order.user_email || order.userEmail).filter(Boolean)).size;
  const latestOrder = orders.length ? orders[0] : null;

  if (adminTotalOrders) adminTotalOrders.textContent = String(totalOrders);
  if (adminTotalRevenue) adminTotalRevenue.textContent = `৳${totalRevenue.toLocaleString('en-US')}`;
  if (adminCustomerCount) adminCustomerCount.textContent = String(uniqueCustomers);
  if (adminLatestOrder) adminLatestOrder.textContent = latestOrder ? `${latestOrder.product}` : '—';

  if (!orders.length) {
    adminOrdersSection.hidden = false;
    adminOrdersList.innerHTML = '<div class="admin-order-item"><div class="admin-order-meta"><strong>No customer orders yet</strong><span>Orders will appear here as soon as customers place them.</span></div></div>';
    adminOrdersCount.textContent = '0';
    return;
  }

  adminOrdersSection.hidden = false;
  adminOrdersCount.textContent = String(totalOrders);
  adminOrdersList.innerHTML = orders.map((order) => `
    <div class="admin-order-item">
      <div class="admin-order-item-top">
        <div>
          <strong>Order #${order.id}</strong>
          <span>${order.user_email || order.userEmail || 'Unknown customer'}</span>
        </div>
        <span class="admin-order-total">৳${Number(order.total || 0).toLocaleString('en-US')}</span>
      </div>
      <div class="admin-order-meta">
        <strong>${order.product}</strong>
        <span>Qty: ${order.quantity || 1}</span>
        <span>Address: ${order.address || 'No address provided'}</span>
        <span>Date: ${new Date(order.created_at || order.createdAt || Date.now()).toLocaleString()}</span>
      </div>
    </div>
  `).join('');
}

function showAdminDashboard() {
  if (adminDashboard) adminDashboard.hidden = false;
  if (adminForm) adminForm.hidden = true;
  if (adminMessage) adminMessage.textContent = '';
}

function showAdminLoginForm() {
  if (adminDashboard) adminDashboard.hidden = true;
  if (adminForm) adminForm.hidden = false;
  if (adminMessage) adminMessage.textContent = '';
}

yearEl.textContent = new Date().getFullYear();

function updateUserLabel(){
  const safeName = (userState.name || 'User').trim() || 'User';
  const label = `Hi, ${safeName}`;
  const triggerTexts = document.querySelectorAll('.auth-trigger-text');
  triggerTexts.forEach(node => {
    node.textContent = label;
  });
  userMenuButton.setAttribute('aria-label', `User account menu for ${safeName}`);
}

function setLoggedInState(name, email = ''){
  userState.name = name || userState.name || 'User';
  if (email) userState.email = email;
  loginButton.style.display = 'none';
  userMenuWrapper.style.display = 'block';
  userMenuWrapper.classList.remove('visible');
  updateUserLabel();
  renderPaymentHistory();
}

function setLoggedOutState(){
  loginButton.style.display = 'inline-flex';
  userMenuWrapper.style.display = 'none';
  userMenuWrapper.classList.remove('visible');
  userState.name = 'User';
  userState.contact = '';
  userState.email = '';
  saveCurrentUser(null);
  if (adminDashboard) adminDashboard.hidden = true;
  if (adminForm) adminForm.hidden = false;
  if (adminModal) {
    adminModal.classList.remove('open');
    adminModal.setAttribute('aria-hidden', 'true');
  }
  if (adminForm) adminForm.reset();
  if (adminOrdersSection) {
    adminOrdersSection.hidden = true;
    adminOrdersList.innerHTML = '';
    adminOrdersCount.textContent = '0';
  }
  if (adminTotalOrders) adminTotalOrders.textContent = '0';
  if (adminTotalRevenue) adminTotalRevenue.textContent = '৳0';
  if (adminCustomerCount) adminCustomerCount.textContent = '0';
  if (adminLatestOrder) adminLatestOrder.textContent = '—';
  const triggerTexts = document.querySelectorAll('.auth-trigger-text');
  triggerTexts.forEach(node => {
    node.textContent = 'Customer';
  });
  userMenuButton.setAttribute('aria-label', 'User account menu');
  renderPaymentHistory();
}

function openLoginModal(){
  authModal.classList.add('open');
  authModal.setAttribute('aria-hidden', 'false');
  const emailInput = document.getElementById('loginEmail');
  emailInput.focus();
}

function closeLoginModal(){
  authModal.classList.remove('open');
  authModal.setAttribute('aria-hidden', 'true');
}

function openAdminModal(){
  adminModal.classList.add('open');
  adminModal.setAttribute('aria-hidden', 'false');

  const currentUser = getCurrentUser();
  if (currentUser && currentUser.role === 'admin') {
    showAdminDashboard();
    loadAdminOrders();
    return;
  }

  showAdminLoginForm();
  document.getElementById('adminEmail').focus();
}

function closeAdminModal(){
  adminModal.classList.remove('open');
  adminModal.setAttribute('aria-hidden', 'true');
}

function openProfileModal(){
  profileName.value = userState.name || '';
  profileContact.value = userState.contact || '';
  profileEmail.value = userState.email || '';
  profileMessage.textContent = '';
  profileModal.classList.add('open');
  profileModal.setAttribute('aria-hidden', 'false');
  profileName.focus();
}

function closeProfileModal(){
  profileModal.classList.remove('open');
  profileModal.setAttribute('aria-hidden', 'true');
}

function openOrderModal(){
  orderMessage.textContent = '';
  renderPaymentHistory();
  orderModal.classList.add('open');
  orderModal.setAttribute('aria-hidden', 'false');
  orderProduct.focus();
}

function closeOrderModal(){
  orderModal.classList.remove('open');
  orderModal.setAttribute('aria-hidden', 'true');
}

function openProductDetailModal(product){
  if (!product) return;
  selectedProductForDetail = product;
  productDetailImage.src = product.image || makePlaceholderDataURL(product.name);
  productDetailImage.alt = product.name;
  productDetailTitle.textContent = product.name;
  productDetailCategory.textContent = product.category;
  productDetailPrice.textContent = `৳${product.price.toLocaleString('en-US')}`;
  productDetailDesc.textContent = product.description || 'No description available for this product.';
  productDetailModal.classList.add('open');
  productDetailModal.setAttribute('aria-hidden', 'false');
}

function closeProductDetailModal(){
  productDetailModal.classList.remove('open');
  productDetailModal.setAttribute('aria-hidden', 'true');
}

function setAuthMode(signup){
  isSignupMode = signup;
  nameField.classList.toggle('visible', signup);
  fullNameInput.required = signup;
  authSubmitButton.textContent = signup ? 'Create account' : 'Login';
  authPromptText.textContent = signup ? 'Already have an account?' : 'New here?';
  createAccountToggle.textContent = signup ? 'Login' : 'Create account';
  document.querySelector('.auth-kicker').textContent = signup ? 'Join us' : 'Welcome back';
  document.getElementById('authTitle').textContent = signup ? 'Create your account' : 'Login to your account';
  authMessage.textContent = '';
}

loginButton.addEventListener('click', () => {
  setAuthMode(false);
  openLoginModal();
});

adminButton.addEventListener('click', () => {
  openAdminModal();
});

userMenuButton.addEventListener('click', () => {
  userMenuWrapper.classList.toggle('visible');
});

profileButton.addEventListener('click', () => {
  userMenuWrapper.classList.remove('visible');
  openProfileModal();
});

orderButton.addEventListener('click', () => {
  userMenuWrapper.classList.remove('visible');
  openOrderModal();
});

logoutButton.addEventListener('click', () => {
  setLoggedOutState();
  if (adminOrdersSection) {
    adminOrdersSection.hidden = true;
    adminOrdersList.innerHTML = '';
    adminOrdersCount.textContent = '0';
  }
  userMenuWrapper.classList.remove('visible');
});

function restoreSession() {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    setLoggedOutState();
    return;
  }

  const users = getUsers();
  const savedUser = users.find(user => user.email === currentUser.email && (user.role === currentUser.role || user.role === 'customer'));

  if (!savedUser) {
    setLoggedOutState();
    return;
  }

  userState.name = savedUser.name;
  userState.contact = savedUser.contact || '';
  userState.email = savedUser.email || '';
  setLoggedInState(savedUser.name, savedUser.email);
}

authClose.addEventListener('click', closeLoginModal);
profileClose.addEventListener('click', closeProfileModal);
orderClose.addEventListener('click', closeOrderModal);
productDetailClose.addEventListener('click', closeProductDetailModal);
productBuyTrigger.addEventListener('click', () => {
  if (!selectedProductForDetail) return;
  orderProduct.value = selectedProductForDetail.name;
  closeProductDetailModal();
  openOrderModal();
});
adminClose.addEventListener('click', closeAdminModal);
adminDashboardLogout.addEventListener('click', () => {
  setLoggedOutState();
  if (adminMessage) {
    adminMessage.textContent = 'You have been logged out.';
    adminMessage.style.color = '#d11a2a';
  }
  if (adminModal) {
    adminModal.classList.remove('open');
    adminModal.setAttribute('aria-hidden', 'true');
  }
});
authModal.addEventListener('click', (event) => {
  if (event.target === authModal) closeLoginModal();
});
profileModal.addEventListener('click', (event) => {
  if (event.target === profileModal) closeProfileModal();
});
orderModal.addEventListener('click', (event) => {
  if (event.target === orderModal) closeOrderModal();
});
productDetailModal.addEventListener('click', (event) => {
  if (event.target === productDetailModal) closeProductDetailModal();
});
adminModal.addEventListener('click', (event) => {
  if (event.target === adminModal) closeAdminModal();
});

createAccountToggle.addEventListener('click', () => {
  setAuthMode(!isSignupMode);
  if (isSignupMode) {
    fullNameInput.focus();
  } else {
    document.getElementById('loginEmail').focus();
  }
});

orderTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;
    orderTabs.forEach(btn => btn.classList.toggle('active', btn === tab));
    orderContents.forEach(panel => panel.classList.toggle('active', panel.id === target));
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (authModal.classList.contains('open')) closeLoginModal();
    if (profileModal.classList.contains('open')) closeProfileModal();
    if (orderModal.classList.contains('open')) closeOrderModal();
    if (productDetailModal.classList.contains('open')) closeProductDetailModal();
    if (adminModal.classList.contains('open')) closeAdminModal();
  }
});

document.querySelectorAll('.quick-option').forEach((button) => {
  button.addEventListener('click', () => {
    const action = button.dataset.action;
    const currentUser = getCurrentUser();

    if (action === 'profile') {
      if (currentUser) {
        openProfileModal();
      } else {
        setAuthMode(false);
        openLoginModal();
      }
      return;
    }

    if (action === 'orders') {
      if (currentUser) {
        openOrderModal();
      } else {
        setAuthMode(false);
        openLoginModal();
      }
      return;
    }

    if (action === 'wishlist') {
      const productSection = document.getElementById('products');
      if (productSection) {
        productSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    if (action === 'support') {
      window.location.href = 'tel:+8801772882910';
    }
  });
});

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  const fullName = fullNameInput.value.trim();
  const users = getUsers();

  if (isSignupMode) {
    const accountExists = users.some(user => user.email.toLowerCase() === email.toLowerCase());

    if (accountExists) {
      authMessage.textContent = 'An account with this email already exists.';
      authMessage.style.color = '#d11a2a';
      return;
    }

    const apiResult = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name: fullName || 'Customer', email, password })
    });

    let newUser;

    if (apiResult.ok && apiResult.data && apiResult.data.user) {
      newUser = apiResult.data.user;
    } else {
      newUser = {
        id: `user-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: fullName || 'Customer',
        email,
        password,
        contact: '',
        role: 'customer'
      };
      users.push(newUser);
      saveUsers(users);
    }

    saveCurrentUser(newUser);
    userState.name = newUser.name;
    userState.email = newUser.email;
    userState.contact = '';

    authMessage.textContent = `Welcome, ${newUser.name}! Your account has been created.`;
    authMessage.style.color = '#0a7d49';
    setLoggedInState(newUser.name, newUser.email);
    setAuthMode(false);
    closeLoginModal();
    loginForm.reset();
    return;
  }

  const apiResult = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });

  let matchedUser = null;

  if (apiResult.ok && apiResult.data && apiResult.data.user) {
    matchedUser = apiResult.data.user;
  } else {
    matchedUser = users.find(user => user.email.toLowerCase() === email.toLowerCase() && user.password === password);
  }

  if (!matchedUser) {
    authMessage.textContent = 'Invalid email or password.';
    authMessage.style.color = '#d11a2a';
    return;
  }

  userState.name = matchedUser.name;
  userState.email = matchedUser.email;
  userState.contact = matchedUser.contact || '';

  saveCurrentUser(matchedUser);
  authMessage.textContent = `Welcome back, ${matchedUser.name}! You are now logged in.`;
  authMessage.style.color = '#0a7d49';

  setLoggedInState(matchedUser.name, matchedUser.email);
  setAuthMode(false);
  closeLoginModal();
  loginForm.reset();
});

profileForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const nextName = profileName.value.trim();
  const nextContact = profileContact.value.trim();
  const nextEmail = profileEmail.value.trim();

  if (!nextName || !nextContact || !nextEmail) {
    profileMessage.textContent = 'Please complete all fields.';
    profileMessage.style.color = '#d11a2a';
    return;
  }

  const currentUser = getCurrentUser();
  const users = getUsers();
  const userIndex = currentUser
    ? users.findIndex(user => user.email.toLowerCase() === currentUser.email.toLowerCase())
    : -1;

  const payload = {
    currentEmail: currentUser?.email || '',
    name: nextName,
    contact: nextContact,
    email: nextEmail
  };

  const apiResult = await apiRequest('/users/profile', {
    method: 'PUT',
    body: JSON.stringify(payload)
  });

  if (apiResult.ok && apiResult.data && apiResult.data.user) {
    saveCurrentUser(apiResult.data.user);
  } else if (userIndex >= 0) {
    users[userIndex].name = nextName;
    users[userIndex].contact = nextContact;
    users[userIndex].email = nextEmail;
    saveUsers(users);
    saveCurrentUser({ ...currentUser, name: nextName, contact: nextContact, email: nextEmail });
  }

  userState.name = nextName;
  userState.contact = nextContact;
  userState.email = nextEmail;

  updateUserLabel();
  profileMessage.textContent = 'Profile updated successfully.';
  profileMessage.style.color = '#0a7d49';
  renderPaymentHistory();
});

orderForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const product = orderProduct.value.trim();
  const quantity = Number(orderQuantity.value || 1);
  const address = orderAddress.value.trim();
  const currentUser = getCurrentUser();

  if (!product || !quantity || !address) {
    orderMessage.textContent = 'Please complete all order fields.';
    orderMessage.style.color = '#d11a2a';
    return;
  }

  const productPrice = products.find(item => item.name.toLowerCase() === product.toLowerCase())?.price || 0;
  const total = productPrice * quantity;
  const newOrder = {
    id: `ORD-${Date.now()}`,
    userEmail: currentUser?.email || 'guest@rbshop.com',
    product,
    quantity,
    address,
    total,
    createdAt: new Date().toISOString()
  };

  const apiResult = await apiRequest('/orders', {
    method: 'POST',
    body: JSON.stringify({
      userEmail: newOrder.userEmail,
      product: newOrder.product,
      quantity: newOrder.quantity,
      address: newOrder.address,
      total: newOrder.total
    })
  });

  if (apiResult.ok && apiResult.data && apiResult.data.order) {
    newOrder.id = `ORD-${apiResult.data.order.id}`;
  } else {
    const orders = getOrders();
    orders.unshift(newOrder);
    saveOrders(orders);
  }

  orderMessage.textContent = `Order placed successfully for ${product} (Qty: ${quantity}).`;
  orderMessage.style.color = '#0a7d49';
  renderPaymentHistory();
  orderForm.reset();
  orderProduct.value = 'Classic Panjabi';
  orderQuantity.value = '1';
});

adminForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = document.getElementById('adminEmail').value.trim();
  const password = document.getElementById('adminPassword').value.trim();

  const apiResult = await apiRequest('/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });

  if ((apiResult.ok && apiResult.data && apiResult.data.user) || (email === 'admin@rbshop.com' && password === 'admin123')) {
    const adminUser = {
      id: 'admin-1',
      name: 'Admin',
      email,
      password,
      contact: '',
      role: 'admin'
    };

    saveCurrentUser(adminUser);
    adminMessage.textContent = 'Admin login successful.';
    adminMessage.style.color = '#0a7d49';
    userState.name = 'Admin';
    userState.email = email;
    userState.contact = '';
    setLoggedInState('Admin', email);
    showAdminDashboard();
    await loadAdminOrders();
    adminForm.reset();
  } else {
    adminMessage.textContent = apiResult.data?.message || 'Invalid admin email or password.';
    adminMessage.style.color = '#d11a2a';
  }
});

restoreSession();

function populateOrderProductOptions(){
  const select = document.getElementById('orderProduct');
  if (!select) return;

  select.innerHTML = '<option value="">Select a product</option>' +
    products.map(product => `<option value="${product.name}">${product.name} - ৳${product.price.toLocaleString('en-US')}</option>`).join('');

  const firstProduct = products[0]?.name || '';
  if (firstProduct) {
    select.value = firstProduct;
  }
}

function renderProducts(list){
  productsEl.innerHTML = '';
  if(!list.length){ productsEl.innerHTML = '<p>No products found.</p>'; return }
  list.forEach(p=>{
    const card = document.createElement('article');
    card.className = 'card';

    const img = document.createElement('img');
    img.alt = p.name;
    img.src = p.image || makePlaceholderDataURL(p.name);
    img.onerror = () => { img.src = makePlaceholderDataURL(p.name); };

    const body = document.createElement('div');
    body.className = 'card-body';

    const h3 = document.createElement('h3'); h3.textContent = p.name;
    const cat = document.createElement('p'); cat.textContent = p.category;
    const price = document.createElement('div'); price.className = 'price'; price.textContent = `৳${p.price.toLocaleString('en-US')}`;

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const detailsBtn = document.createElement('button');
    detailsBtn.type = 'button';
    detailsBtn.className = 'button secondary-button';
    detailsBtn.textContent = 'View details';
    detailsBtn.addEventListener('click', () => openProductDetailModal(p));

    const buyBtn = document.createElement('button');
    buyBtn.type = 'button';
    buyBtn.className = 'button card-buy-button';
    buyBtn.textContent = 'Buy now';
    buyBtn.addEventListener('click', () => {
      orderProduct.value = p.name;
      closeProductDetailModal();
      openOrderModal();
    });

    actions.appendChild(detailsBtn);
    actions.appendChild(buyBtn);

    body.appendChild(h3);
    body.appendChild(cat);
    body.appendChild(price);
    body.appendChild(actions);

    card.appendChild(img);
    card.appendChild(body);
    productsEl.appendChild(card);
  })
}

function makePlaceholderDataURL(text){
  const w = 600, h = 400;
  const bg = encodeURIComponent('#eee');
  const fg = encodeURIComponent('#666');
  const label = encodeURIComponent(text);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><rect width='100%' height='100%' fill='${decodeURIComponent(bg)}'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='Arial, Helvetica, sans-serif' font-size='28' fill='${decodeURIComponent(fg)}'>${decodeURIComponent(label)}</text></svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

function renderCategories(){
  const cats = ['All',...new Set(products.map(p=>p.category).filter(c=>c !== 'Others'))];
  categoriesEl.innerHTML = '';
  cats.forEach(cat=>{
    const btn = document.createElement('button');
    btn.className = 'cat-btn';
    btn.textContent = cat;
    btn.addEventListener('click',()=>{
      document.querySelectorAll('.cat-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      filterProducts(cat==='All'?null:cat, searchEl.value);
    })
    categoriesEl.appendChild(btn);
  })
  // activate All
  const first = categoriesEl.querySelector('.cat-btn'); if(first) first.classList.add('active');
}

function filterProducts(category, q){
  q = (q||'').trim().toLowerCase();
  let res = products.slice();
  if(category) res = res.filter(p=>p.category===category);
  if(q) res = res.filter(p=>p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  renderProducts(res);
}

searchEl.addEventListener('input',()=>{
  const active = document.querySelector('.cat-btn.active');
  const cat = active && active.textContent !== 'All' ? active.textContent : null;
  filterProducts(cat, searchEl.value);
});

window.addEventListener('load', ()=> document.body.classList.add('loaded'));

renderCategories();
populateOrderProductOptions();
renderProducts(products);
