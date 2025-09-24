import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 30000 // 30 seconds timeout
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle responses and errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
      toast.error('Session expired. Please login again.');
    } else if (error.response?.status === 500) {
      toast.error('Server error. Please try again later.');
    } else if (error.code === 'NETWORK_ERROR') {
      toast.error('Network error. Please check your connection.');
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (userData) => api.put('/auth/profile', userData)
};

// Centers API
export const centersAPI = {
  getCenters: (params) => api.get('/centers', { params }),
  getCenter: (id) => api.get(`/centers/${id}`),
  createCenter: (centerData) => api.post('/centers', centerData),
  updateCenter: (id, centerData) => api.put(`/centers/${id}`, centerData),
  deleteCenter: (id) => api.delete(`/centers/${id}`)
};

// Marketplace API
export const marketplaceAPI = {
  getItems: (params) => api.get('/marketplace', { params }),
  getItem: (id) => api.get(`/marketplace/${id}`),
  createItem: (itemData) => api.post('/marketplace', itemData),
  updateItem: (id, itemData) => api.put(`/marketplace/${id}`, itemData),
  deleteItem: (id) => api.delete(`/marketplace/${id}`),
  expressInterest: (id, message) => api.post(`/marketplace/${id}/interest`, { message }),
  markAsSold: (id, buyerId) => api.put(`/marketplace/${id}/sold`, { buyerId })
};

// Pickup API
export const pickupAPI = {
  createRequest: (requestData) => api.post('/pickups', requestData),
  getMyRequests: () => api.get('/pickups/my-requests'),
  getRequest: (id) => api.get(`/pickups/${id}`),
  updateStatus: (id, statusData) => api.put(`/pickups/${id}/status`, statusData)
};

// Rewards API
export const rewardsAPI = {
  getTransactions: (params) => api.get('/rewards/transactions', { params }),
  getBalance: () => api.get('/rewards/balance'),
  getAvailable: () => api.get('/rewards/available'),
  redeemDiscount: (redeemData) => api.post('/rewards/redeem/discount', redeemData),
  redeemService: (redeemData) => api.post('/rewards/redeem/service', redeemData),
  getVouchers: () => api.get('/rewards/vouchers'),
  useVoucher: (id, orderData) => api.put(`/rewards/vouchers/${id}/use`, orderData),
  getLeaderboard: (params) => api.get('/rewards/leaderboard', { params })
};

// Users API
export const usersAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (userData) => api.put('/users/profile', userData),
  getDashboard: () => api.get('/users/dashboard'),
  getMarketplaceItems: (params) => api.get('/users/marketplace-items', { params })
};

export default api;
