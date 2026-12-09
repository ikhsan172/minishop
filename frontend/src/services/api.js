import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export const getCategories = async () => {
  const res = await api.get('/categories');
  return res.data.data;
};

export const getProducts = async (params = {}) => {
  const res = await api.get('/products', { params });
  return res.data.data;
};

export const getProduct = async (id) => {
  const res = await api.get(`/products/${id}`);
  return res.data.data;
};

export const createProduct = async (data) => {
  const res = await api.post('/products', data);
  return res.data.data;
};

export const updateProduct = async (id, data) => {
  const res = await api.put(`/products/${id}`, data);
  return res.data.data;
};

export const deleteProduct = async (id) => {
  const res = await api.delete(`/products/${id}`);
  return res.data;
};

export const getOrders = async () => {
  const res = await api.get('/orders');
  return res.data.data;
};

export const getOrder = async (id) => {
  const res = await api.get(`/orders/${id}`);
  return res.data.data;
};

export const createOrder = async (items) => {
  const res = await api.post('/orders', { items });
  return res.data.data;
};

export default api;
