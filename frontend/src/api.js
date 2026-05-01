import axios from 'axios';

const api = axios.create({
    baseURL: 'https://team-task-manager-full-stack-production-8818.up.railway.app/api', // Change this to your Railway URL later
});

// Automatically attach the token to all requests if it exists
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;