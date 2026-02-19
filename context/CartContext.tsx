
import React, { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

interface CartItem {
    product: any;
    quantity: number;
}

interface CartContextType {
    cart: CartItem[];
    cartCount: number;
    cartTotal: number;
    cartLoading: boolean;
    addToCart: (productId: string, quantity?: number) => Promise<{ success: boolean; message?: string }>;
    removeFromCart: (productId: string) => Promise<void>;
    updateQuantity: (productId: string, quantity: number) => Promise<void>;
    refreshCart: () => Promise<void>;
    isInCart: (productId: string) => boolean;
}

const CartContext = createContext<CartContextType | null>(null);

export const CartProvider = ({ children }: { children: ReactNode }) => {
    const { user } = useAuth();
    const [cart, setCart] = useState<CartItem[]>([]);
    const [cartLoading, setCartLoading] = useState(false);

    const refreshCart = useCallback(async () => {
        if (!user) {
            setCart([]);
            return;
        }
        setCartLoading(true);
        try {
            const data = await api.getCart();
            if (data && Array.isArray(data.items)) {
                setCart(data.items);
            } else if (Array.isArray(data)) {
                setCart(data);
            } else {
                setCart([]);
            }
        } catch (error) {
            console.error('Failed to load cart:', error);
            setCart([]);
        } finally {
            setCartLoading(false);
        }
    }, [user]);

    // Reload cart whenever user changes (login/logout)
    useEffect(() => {
        refreshCart();
    }, [user]);

    const addToCart = async (productId: string, quantity: number = 1) => {
        if (!user) {
            return { success: false, message: 'Please login to add items to your cart' };
        }
        try {
            const result = await api.addToCart(productId, quantity);
            if (result) {
                await refreshCart();
                return { success: true };
            }
            return { success: false, message: 'Failed to add to cart' };
        } catch (error) {
            console.error('addToCart error:', error);
            return { success: false, message: 'Network error' };
        }
    };

    const removeFromCart = async (productId: string) => {
        try {
            await api.removeFromCart(productId);
            setCart(prev => prev.filter(item => {
                const id = item.product?._id || item.product;
                return id !== productId;
            }));
        } catch (error) {
            console.error('removeFromCart error:', error);
        }
    };

    const updateQuantity = async (productId: string, quantity: number) => {
        if (quantity < 1) {
            await removeFromCart(productId);
            return;
        }
        try {
            await api.updateCartItem(productId, quantity);
            setCart(prev => prev.map(item => {
                const id = item.product?._id || item.product;
                return id === productId ? { ...item, quantity } : item;
            }));
        } catch (error) {
            console.error('updateQuantity error:', error);
        }
    };

    const isInCart = (productId: string) => {
        return cart.some(item => {
            const id = item.product?._id || item.product;
            return id === productId;
        });
    };

    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartTotal = cart.reduce((sum, item) => {
        const price = item.product?.price || 0;
        return sum + price * item.quantity;
    }, 0);

    return (
        <CartContext.Provider value={{
            cart, cartCount, cartTotal, cartLoading,
            addToCart, removeFromCart, updateQuantity,
            refreshCart, isInCart,
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) throw new Error('useCart must be used within a CartProvider');
    return context;
};
