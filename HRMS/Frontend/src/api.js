import axios from "axios";

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL ||
        "http://localhost:3200/api"
});

export default API;