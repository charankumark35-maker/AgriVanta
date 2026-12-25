/**
 * AgriVanta Frontend Central API Service
 * Connects frontend views to FastAPI backend endpoints.
 * Handles JWT auth token caching, requests, and graceful fallback.
 */

const PRODUCTION_API_URL = 'https://agrivanta-ap.vercel.app/api/v1';
const isLocalHost = ['localhost', '127.0.0.1', ''].includes(window.location.hostname);
const API_BASE_URL = window.AGRIVANTA_API_URL || (
  isLocalHost ? 'http://localhost:8000/api/v1' : PRODUCTION_API_URL
);

const AgriAPI = {
  baseUrl: API_BASE_URL,

  // --- Token & Auth Helpers ---
  getToken() {
    return localStorage.getItem('agrivanta_token');
  },

  setToken(token) {
    if (token) {
      localStorage.setItem('agrivanta_token', token);
    } else {
      localStorage.removeItem('agrivanta_token');
    }
  },

  getUser() {
    const raw = localStorage.getItem('agrivanta_user');
    try {
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  },

  setUser(user) {
    if (user) {
      localStorage.setItem('agrivanta_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('agrivanta_user');
    }
  },

  logout() {
    this.setToken(null);
    this.setUser(null);
  },

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, { ...options, headers });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        // Handle token expiration
        if (response.status === 401 && token) {
          console.warn('AgriVanta: Session expired or invalid token');
          this.logout();
        }
        const errorMsg = data && (data.detail || data.message) ? data.detail || data.message : `HTTP ${response.status}`;
        throw new Error(errorMsg);
      }

      return data;
    } catch (err) {
      console.warn(`AgriAPI Error [${endpoint}]:`, err.message);
      throw err;
    }
  },

  // --- 1. Health ---
  async checkHealth() {
    try {
      const res = await fetch(`${API_BASE_URL.replace('/api/v1', '')}/health`);
      return await res.json();
    } catch (e) {
      return { status: 'offline', error: e.message };
    }
  },

  // --- 2. Auth Endpoints ---
  async register(name, email, password, phone, location, role, farmSize, mainCrops) {
    const payload = { name, email, password, phone, location };
    if (role) payload.role = role;
    if (farmSize) payload.farm_size = farmSize;
    if (mainCrops) payload.main_crops = mainCrops;

    const data = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (data.access_token) {
      this.setToken(data.access_token);
      this.setUser(data.user);
    }
    return data;
  },

  async login(email, password, phone) {
    const payload = { password };
    if (email) payload.email = email;
    if (phone) payload.phone = phone;

    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (data.access_token) {
      this.setToken(data.access_token);
      this.setUser(data.user);
    }
    return data;
  },

  async getProfile() {
    return await this.request('/auth/me');
  },

  // --- 3. Crop Guide Endpoints ---
  async getCrops(category, season, search) {
    const params = new URLSearchParams();
    if (category && category !== 'all') params.append('category', category);
    if (season && season !== 'all') params.append('season', season);
    if (search) params.append('search', search);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    return await this.request(`/crops/${queryString}`);
  },

  async getCropDetail(cropId) {
    return await this.request(`/crops/${cropId}`);
  },

  async toggleSaveCrop(cropId) {
    return await this.request(`/crops/${cropId}/save`, { method: 'POST' });
  },

  // --- 4. Smart Farming & Live Weather ---
  async getWeather(location = 'Hyderabad') {
    return await this.request(`/smart-farming/weather?location=${encodeURIComponent(location)}`);
  },

  async getCropRecommendations(soilType, season, waterAvailability = 'Moderate', location = 'Regional Zone') {
    return await this.request('/smart-farming/crop-recommendations', {
      method: 'POST',
      body: JSON.stringify({
        location,
        season,
        soil_type: soilType,
        water_availability: waterAvailability,
        farm_size_acres: 2.0
      })
    });
  },

  // --- 5. AI Farming Chatbot ---
  async askAIAssistant(message, language = 'en', conversationId = null) {
    return await this.request('/ai-assistant/chat', {
      method: 'POST',
      body: JSON.stringify({ message, language, conversation_id: conversationId })
    });
  },

  // --- 6. Plant Disease Detection ---
  async diagnoseLeafImage(file) {
    const formData = new FormData();
    formData.append('image', file);

    const url = `${API_BASE_URL}/disease-detection/diagnose`;
    const token = this.getToken();
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: formData
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Upload error' }));
      throw new Error(err.detail || 'Disease diagnosis request failed');
    }
    return await res.json();
  },

  // --- 7. Farmer Hub Forum ---
  async getHubPosts(category = null, search = null) {
    const params = new URLSearchParams();
    if (category && category !== 'all') params.append('category', category);
    if (search) params.append('search', search);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return await this.request(`/hub/posts${qs}`);
  },

  async createHubPost(title, content, category) {
    return await this.request('/hub/posts', {
      method: 'POST',
      body: JSON.stringify({ title, content, category })
    });
  },

  async addPostComment(postId, content) {
    return await this.request(`/hub/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content })
    });
  },

  // --- 8. Marketplace & Orders ---
  async getProducts(category = null, search = null) {
    const params = new URLSearchParams();
    if (category && category !== 'all') params.append('category', category);
    if (search) params.append('search', search);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return await this.request(`/marketplace/products${qs}`);
  },

  async createOrder(items, shippingAddress, contactPhone) {
    return await this.request('/marketplace/orders', {
      method: 'POST',
      body: JSON.stringify({
        items,
        shipping_address: shippingAddress,
        contact_phone: contactPhone,
        payment_method: 'cash_on_delivery'
      })
    });
  },

  async listProduct(productData) {
    return await this.request('/marketplace/products', {
      method: 'POST',
      body: JSON.stringify(productData)
    });
  },

  async getUserOrders() {
    return await this.request('/marketplace/orders');
  },

  async getOrderDetail(orderId) {
    return await this.request(`/marketplace/orders/${orderId}`);
  },

  // --- 9. Contact & Inquiries ---
  async submitContact(name, email, subject, phone, message, farmerType = 'General Inquiry') {
    return await this.request('/contact/', {
      method: 'POST',
      body: JSON.stringify({
        name,
        email,
        subject,
        phone,
        message,
        farmer_type: farmerType
      })
    });
  },

  // --- 10. Farm Finance & Expense Tracker ---
  async getFinancialSummary(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return await this.request(`/finance/summary${qs ? '?' + qs : ''}`);
  },

  async getTransactions(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return await this.request(`/finance/transactions${qs ? '?' + qs : ''}`);
  },

  async getTransaction(id) {
    return await this.request(`/finance/transactions/${id}`);
  },

  async createTransaction(transactionData) {
    return await this.request('/finance/transactions', {
      method: 'POST',
      body: JSON.stringify(transactionData)
    });
  },

  async updateTransaction(id, transactionData) {
    return await this.request(`/finance/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transactionData)
    });
  },

  async deleteTransaction(id) {
    return await this.request(`/finance/transactions/${id}`, {
      method: 'DELETE'
    });
  },

  async getCropProfitability(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return await this.request(`/finance/crop-profitability${qs ? '?' + qs : ''}`);
  },

  async getCategoryBreakdown(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return await this.request(`/finance/category-breakdown${qs ? '?' + qs : ''}`);
  },

  async getBudgets(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return await this.request(`/finance/budgets${qs ? '?' + qs : ''}`);
  },

  async createBudget(budgetData) {
    return await this.request('/finance/budgets', {
      method: 'POST',
      body: JSON.stringify(budgetData)
    });
  },

  async deleteBudget(id) {
    return await this.request(`/finance/budgets/${id}`, {
      method: 'DELETE'
    });
  },

  getExportCsvUrl(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return `${API_BASE_URL}/finance/export-csv${qs ? '?' + qs : ''}`;
  }
};

window.AgriAPI = AgriAPI;
