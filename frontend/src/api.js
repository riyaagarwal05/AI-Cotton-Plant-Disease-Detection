import axios from "axios";
import logger from "./utils/logger.js";

const API = axios.create({
  baseURL: "http://localhost:5100/api",
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  logger.debug(
    `API Request: ${config.method.toUpperCase()} ${config.url}`,
    config.data
  );
  return config;
});

API.interceptors.response.use(
  (response) => {
    logger.debug(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    logger.error(
      `API Error: ${error.response?.status || "Network"} ${error.config?.url}`,
      error.message
    );
    return Promise.reject(error);
  }
);

export default API;
