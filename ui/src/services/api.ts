import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor to handle leading slashes in relative paths
api.interceptors.request.use((config) => {
    if (config.url && config.url.startsWith('/')) {
        // If the URL starts with / and it's not an absolute URL, 
        // remove the leading slash to make it relative to baseURL
        config.url = config.url.substring(1);
    }
    return config;
});

// Interceptor for Auth Token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Token ${token}`;
    }

    // Debug logging for developers
    if (import.meta.env.DEV) {
        const finalUrl = config.baseURL ? `${config.baseURL}${config.url}` : config.url;
        console.debug(`[API Request] ${config.method?.toUpperCase()} ${finalUrl}`, config.data || '');
    }

    return config;
});

// Interceptor for Debug Response logging
if (import.meta.env.DEV) {
    api.interceptors.response.use(
        (response) => {
            console.debug(`[API Response] ${response.status} ${response.config.url}`, response.data);
            return response;
        },
        (error) => {
            console.error(`[API Error] ${error.response?.status || 'Network Error'} ${error.config?.url}`, error.response?.data || error.message);
            return Promise.reject(error);
        }
    );
}

export default api;
