import axios from "axios";

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "http://localhost:5000/api",
});

let bearer = null;

instance.interceptors.request.use((config) => {
  if (bearer) config.headers.Authorization = `Bearer ${bearer}`;
  return config;
});

const api = {
  setToken(token) {
    bearer = token;
  },
  async get(url, params) {
    const { data } = await instance.get(url, { params });
    return data;
  },
  async post(url, body) {
    const { data } = await instance.post(url, body);
    return data;
  },
  async put(url, body) {
    const { data } = await instance.put(url, body);
    return data;
  },
};

export default api;
