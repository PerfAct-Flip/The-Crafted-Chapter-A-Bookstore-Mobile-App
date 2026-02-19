
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = "https://the-crafted-chapter-a-bookstore-backend.onrender.com/api";

const getAuthToken = async () => {
    return await AsyncStorage.getItem('userToken');
};

export const api = {

    login: async (email: string, password: string) => {
        const response = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });
        const data = await response.json();
        if (response.ok) {
            if (data.token) {
                await AsyncStorage.setItem('userToken', data.token);
            } else {
                await AsyncStorage.removeItem('userToken');
            }
            if (data.user) {
                await AsyncStorage.setItem('userData', JSON.stringify(data.user));
            } else {
                await AsyncStorage.removeItem('userData');
            }
            return { ...data, success: true };
        }
        return { success: false, message: data.message || 'Invalid email or password' };
    },

    register: async (name: string, email: string, password: string) => {
        try {
            const response = await fetch(`${BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password }),
            });
            const data = await response.json();
            if (response.ok) {
                if (data.token) await AsyncStorage.setItem('userToken', data.token);
                if (data.user) await AsyncStorage.setItem('userData', JSON.stringify(data.user));
                return { ...data, success: true };
            }
            return { success: false, message: data.message || 'Registration failed' };
        } catch (error) {
            console.error('register failed:', error);
            return { success: false, message: 'Network error. Please try again.' };
        }
    },

    getProducts: async () => {
        try {
            const response = await fetch(`${BASE_URL}/products`);
            if (!response.ok) throw new Error(`Server error: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('getProducts failed:', error);
            return [];
        }
    },

    getProductById: async (id: string) => {
        try {
            const response = await fetch(`${BASE_URL}/products/${id}`);
            if (!response.ok) throw new Error(`Server error: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('getProductById failed:', error);
            return null;
        }
    },

    toggleFavorite: async (id: string) => {
        try {
            const token = await getAuthToken();
            const response = await fetch(`${BASE_URL}/products/${id}/favorite`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) throw new Error(`Server error: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('toggleFavorite failed:', error);
            return null;
        }
    },

    getProfile: async () => {
        try {
            const token = await getAuthToken();
            const response = await fetch(`${BASE_URL}/auth/profile`, {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok) throw new Error(`Server error: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('getProfile failed:', error);
            return null;
        }
    },

    // ─── Cart ──────────────────────────────────────────────────────────────────

    getCart: async () => {
        try {
            const token = await getAuthToken();
            const response = await fetch(`${BASE_URL}/cart`, {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok) throw new Error(`Server error: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('getCart failed:', error);
            return null;
        }
    },

    addToCart: async (productId: string, quantity: number = 1) => {
        try {
            const token = await getAuthToken();
            const response = await fetch(`${BASE_URL}/cart`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ productId, quantity }),
            });
            if (!response.ok) throw new Error(`Server error: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('addToCart failed:', error);
            return null;
        }
    },

    removeFromCart: async (productId: string) => {
        try {
            const token = await getAuthToken();
            const response = await fetch(`${BASE_URL}/cart/${productId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok) throw new Error(`Server error: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('removeFromCart failed:', error);
            return null;
        }
    },

    updateCartItem: async (productId: string, quantity: number) => {
        try {
            const token = await getAuthToken();
            const response = await fetch(`${BASE_URL}/cart/${productId}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ quantity }),
            });
            if (!response.ok) throw new Error(`Server error: ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('updateCartItem failed:', error);
            return null;
        }
    },

    logout: async () => {
        await AsyncStorage.removeItem('userToken');
        await AsyncStorage.removeItem('userData');
    },
};
