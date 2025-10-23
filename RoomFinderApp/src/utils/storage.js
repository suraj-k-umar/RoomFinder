import AsyncStorage from '@react-native-async-storage/async-storage';

export const storage = {
    // Save token
    saveToken: async token => {
        try {
            await AsyncStorage.setItem('token', token);
        } catch (error) {
            console.error('Error saving token:', error);
        }
    },

    // Get token
    getToken: async () => {
        try {
            return await AsyncStorage.getItem('token');
        } catch (error) {
            console.error('Error getting token:', error);
            return null;
        }
    },

    // Remove token
    removeToken: async () => {
        try {
            await AsyncStorage.removeItem('token');
        } catch (error) {
            console.error('Error removing token:', error);
        }
    },

    // Save user data
    saveUser: async user => {
        try {
            await AsyncStorage.setItem('user', JSON.stringify(user));
        } catch (error) {
            console.error('Error saving user:', error);
        }
    },

    // Get user data
    getUser: async () => {
        try {
            const user = await AsyncStorage.getItem('user');
            return user ? JSON.parse(user) : null;
        } catch (error) {
            console.error('Error getting user:', error);
            return null;
        }
    },

    // Remove user data
    removeUser: async () => {
        try {
            await AsyncStorage.removeItem('user');
        } catch (error) {
            console.error('Error removing user:', error);
        }
    },

    // Clear all data
    clearAll: async () => {
        try {
            await AsyncStorage.clear();
        } catch (error) {
            console.error('Error clearing storage:', error);
        }
    },
};