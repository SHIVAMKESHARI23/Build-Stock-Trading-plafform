import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (userData) => api.post('/auth/login', userData),
};

export const stockAPI = {
  getPopular: () => api.get('/stocks/popular'),
  getPrice: (symbol) => api.get(`/stocks/${symbol}`),
  getHistory: (symbol) => api.get(`/stocks/${symbol}/history`),
};

export const orderAPI = {
  buy: (orderData) => api.post('/order/buy', orderData),
  sell: (orderData) => api.post('/order/sell', orderData),
  getPortfolio: () => api.get('/order/portfolio'),
  getHistory: () => api.get('/order/history'),
};

export default api;
