import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Replace with your backend URL
const API_URL = 'http://192.168.1.100:5000/api'; // For Android emulator use: http://10.0.2.2:5000/api

const api = axios.create({
    baseURL: API_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use(
    async config => {
        const token = await AsyncStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    error => {
        return Promise.reject(error);
    },
);

// Handle response errors
api.interceptors.response.use(
    response => response,
    async error => {
        if (error.response?.status === 401) {
            await AsyncStorage.removeItem('token');
            await AsyncStorage.removeItem('user');
        }
        return Promise.reject(error);
    },
);

// Auth APIs
export const authAPI = {
    register: data => api.post('/auth/register', data),
    login: data => api.post('/auth/login', data),
    getProfile: () => api.get('/auth/profile'),
    updateProfile: data => api.put('/auth/profile', data),
};

// Room APIs
export const roomAPI = {
    getAllRooms: params => api.get('/rooms', { params }),
    getRoomById: id => api.get(`/rooms/${id}`),
    getMyRooms: () => api.get('/rooms/my-rooms'),
    createRoom: data => {
        const formData = new FormData();
        Object.keys(data).forEach(key => {
            if (key === 'images') {
                data[key].forEach((image, index) => {
                    formData.append('images', {
                        uri: image.uri,
                        type: image.type || 'image/jpeg',
                        name: image.fileName || `image_${index}.jpg`,
                    });
                });
            } else if (key === 'amenities' || key === 'preferences') {
                formData.append(key, JSON.stringify(data[key]));
            } else {
                formData.append(key, data[key]);
            }
        });
        return api.post('/rooms', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
    updateRoom: (id, data) => api.put(`/rooms/${id}`, data),
    deleteRoom: id => api.delete(`/rooms/${id}`),
};

// Favorite APIs
export const favoriteAPI = {
    getFavorites: () => api.get('/favorites'),
    addFavorite: roomId => api.post('/favorites', { roomId }),
    removeFavorite: roomId => api.delete(`/favorites/${roomId}`),
    checkFavorite: roomId => api.get(`/favorites/check/${roomId}`),
};

// Message APIs
export const messageAPI = {
    sendMessage: data => api.post('/messages', data),
    getConversations: () => api.get('/messages/conversations'),
    getConversation: otherUserId => api.get(`/messages/conversation/${otherUserId}`),
    getUnreadCount: () => api.get('/messages/unread-count'),
};

// Admin APIs
export const adminAPI = {
    getDashboardStats: () => api.get('/admin/stats'),
    getAllUsers: () => api.get('/admin/users'),
    toggleUserStatus: userId => api.put(`/admin/users/${userId}/toggle-status`),
    getAllReports: () => api.get('/admin/reports'),
    createReport: data => api.post('/admin/reports', data),
    updateReportStatus: (reportId, data) => api.put(`/admin/reports/${reportId}`, data),
    deleteRoom: roomId => api.delete(`/admin/rooms/${roomId}`),
};

export default api;