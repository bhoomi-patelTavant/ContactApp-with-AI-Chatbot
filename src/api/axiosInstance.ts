import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "http://localhost:3008/api/v1/",
  timeout: 300000 // 5 minutes
});

export default axiosInstance;