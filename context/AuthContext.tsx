
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

interface AuthContextType {
    user: any;
    loading: boolean;
    login: (email: string, password: string) => Promise<any>;
    register: (name: string, email: string, password: string) => Promise<any>;
    logout: () => Promise<void>;
    updateFavorites: (productId: string) => Promise<any>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStorageData();
    }, []);

    async function loadStorageData() {
        try {
            const authDataSerialized = await AsyncStorage.getItem('userData');
            if (authDataSerialized) {
                const _authData = JSON.parse(authDataSerialized);
                setUser(_authData);
            }
        } catch (error) {
            // Corrupted storage — clear it so the user can log in fresh
            console.warn('Failed to load auth data from storage, clearing:', error);
            await AsyncStorage.removeItem('userData');
            await AsyncStorage.removeItem('userToken');
        } finally {
            setLoading(false);
        }
    }

    const login = async (email: string, password: string) => {
        const data = await api.login(email, password);
        if (data.success && data.user) {
            setUser(data.user);
            // Fetch full profile so favorites etc. are always up to date
            const profile = await api.getProfile();
            if (profile && profile._id) {
                setUser(profile);
                await AsyncStorage.setItem('userData', JSON.stringify(profile));
            }
        }
        return data;
    };

    const register = async (name: string, email: string, password: string) => {
        const data = await api.register(name, email, password);
        if (data.success && data.user) {
            setUser(data.user);
            const profile = await api.getProfile();
            if (profile && profile._id) {
                setUser(profile);
                await AsyncStorage.setItem('userData', JSON.stringify(profile));
            }
        }
        return data;
    };

    const logout = async () => {
        await api.logout();
        setUser(null);
    };

    const updateFavorites = async (productId: string) => {
        const data = await api.toggleFavorite(productId);
        const profile = await api.getProfile();
        if (profile && profile._id) {
            setUser(profile);
            await AsyncStorage.setItem('userData', JSON.stringify(profile));
        }
        return data;
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, updateFavorites }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
