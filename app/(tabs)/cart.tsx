
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const BRAND = {
    primary: '#1a1a2e',
    accent: '#E8A87C',
    card: '#16213e',
    surface: '#0f3460',
    text: '#ECEDEE',
    subtext: '#9BA1A6',
    red: '#e94560',
    white: '#FFFFFF',
    bg: '#0d0d1a',
    green: '#4ECDC4',
};

export default function CartScreen() {
    const { user } = useAuth();
    const { cart, cartCount, cartTotal, cartLoading, removeFromCart, updateQuantity } = useCart();
    const router = useRouter();

    if (!user) {
        return (
            <View style={styles.centerScreen}>
                <StatusBar barStyle="light-content" />
                <Text style={{ fontSize: 56 }}>🛒</Text>
                <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
                <Text style={styles.emptySubtitle}>Login to save items and checkout</Text>
                <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/login')}>
                    <Text style={styles.actionBtnText}>Login to Continue</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (cartLoading) {
        return (
            <View style={styles.centerScreen}>
                <ActivityIndicator size="large" color={BRAND.accent} />
                <Text style={styles.emptySubtitle}>Loading cart...</Text>
            </View>
        );
    }

    if (cart.length === 0) {
        return (
            <View style={styles.container}>
                <StatusBar barStyle="light-content" backgroundColor={BRAND.primary} />
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>My Cart</Text>
                    <View style={styles.cartBadgeWrap}>
                        <IconSymbol name="cart.fill" size={22} color={BRAND.accent} />
                    </View>
                </View>
                <View style={styles.centerScreen}>
                    <Text style={{ fontSize: 64 }}>🛒</Text>
                    <Text style={styles.emptyTitle}>Cart is Empty</Text>
                    <Text style={styles.emptySubtitle}>Add books from the library to get started</Text>
                    <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/(tabs)')}>
                        <Text style={styles.actionBtnText}>Browse Books</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={BRAND.primary} />

            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>My Cart</Text>
                    <Text style={styles.headerSub}>{cartCount} item{cartCount !== 1 ? 's' : ''}</Text>
                </View>
                <View style={styles.cartBadgeWrap}>
                    <IconSymbol name="cart.fill" size={20} color={BRAND.accent} />
                    {cartCount > 0 && (
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>{cartCount}</Text>
                        </View>
                    )}
                </View>
            </View>

            <FlatList
                data={cart}
                keyExtractor={(item, idx) => {
                    const id = item.product?._id || item.product || String(idx);
                    return id;
                }}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                    const product = item.product;
                    const productId = product?._id || product;

                    return (
                        <TouchableOpacity
                            style={styles.cartItem}
                            onPress={() => router.push({ pathname: '/product/[id]', params: { id: productId } } as any)}
                            activeOpacity={0.85}
                        >
                            <Image
                                source={{ uri: product?.coverImage || 'https://via.placeholder.com/80x110/16213e/E8A87C?text=Book' }}
                                style={styles.itemImage}
                                resizeMode="cover"
                            />
                            <View style={styles.itemInfo}>
                                <Text style={styles.itemTitle} numberOfLines={2}>{product?.title || 'Unknown Book'}</Text>
                                <Text style={styles.itemAuthor} numberOfLines={1}>{product?.author || ''}</Text>
                                <Text style={styles.itemPrice}>${((product?.price || 0) * item.quantity).toFixed(2)}</Text>
                            </View>
                            <View style={styles.qtyColumn}>
                                {/* Quantity control */}
                                <View style={styles.qtyControl}>
                                    <TouchableOpacity
                                        style={styles.qtyBtn}
                                        onPress={() => updateQuantity(productId, item.quantity - 1)}
                                    >
                                        <Text style={styles.qtyBtnText}>−</Text>
                                    </TouchableOpacity>
                                    <Text style={styles.qtyValue}>{item.quantity}</Text>
                                    <TouchableOpacity
                                        style={styles.qtyBtn}
                                        onPress={() => updateQuantity(productId, item.quantity + 1)}
                                    >
                                        <Text style={styles.qtyBtnText}>+</Text>
                                    </TouchableOpacity>
                                </View>
                                {/* Remove */}
                                <TouchableOpacity
                                    style={styles.removeBtn}
                                    onPress={() => removeFromCart(productId)}
                                >
                                    <IconSymbol name="xmark" size={12} color={BRAND.red} />
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                    );
                }}
                ListFooterComponent={
                    <View style={styles.summary}>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Subtotal ({cartCount} items)</Text>
                            <Text style={styles.summaryValue}>${cartTotal.toFixed(2)}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Shipping</Text>
                            <Text style={[styles.summaryValue, { color: BRAND.green }]}>Free</Text>
                        </View>
                        <View style={[styles.summaryRow, styles.totalRow]}>
                            <Text style={styles.totalLabel}>Total</Text>
                            <Text style={styles.totalValue}>${cartTotal.toFixed(2)}</Text>
                        </View>

                        <TouchableOpacity style={styles.checkoutBtn}>
                            <IconSymbol name="cart.fill" size={18} color={BRAND.primary} />
                            <Text style={styles.checkoutBtnText}>Proceed to Checkout</Text>
                        </TouchableOpacity>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: BRAND.bg },
    centerScreen: {
        flex: 1, backgroundColor: BRAND.bg,
        justifyContent: 'center', alignItems: 'center',
        padding: 32, gap: 14,
    },
    header: {
        backgroundColor: BRAND.primary,
        paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 16 : 60,
        paddingBottom: 20, paddingHorizontal: 20,
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
    },
    headerTitle: { color: BRAND.white, fontSize: 26, fontWeight: '800' },
    headerSub: { color: BRAND.subtext, fontSize: 13, marginTop: 3 },
    cartBadgeWrap: { position: 'relative', padding: 4 },
    badge: {
        position: 'absolute', top: -2, right: -2,
        backgroundColor: BRAND.red,
        width: 18, height: 18, borderRadius: 9,
        justifyContent: 'center', alignItems: 'center',
    },
    badgeText: { color: BRAND.white, fontSize: 10, fontWeight: '800' },
    list: { padding: 16, paddingBottom: 40, gap: 12 },
    cartItem: {
        flexDirection: 'row',
        backgroundColor: BRAND.card,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3, shadowRadius: 6, elevation: 5,
    },
    itemImage: { width: 90, height: 120 },
    itemInfo: {
        flex: 1, padding: 12, justifyContent: 'center', gap: 4,
    },
    itemTitle: { color: BRAND.white, fontSize: 14, fontWeight: '700', lineHeight: 20 },
    itemAuthor: { color: BRAND.subtext, fontSize: 12 },
    itemPrice: { color: BRAND.accent, fontSize: 16, fontWeight: '800', marginTop: 4 },
    qtyColumn: {
        padding: 10, justifyContent: 'space-between', alignItems: 'center',
    },
    qtyControl: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        backgroundColor: BRAND.surface, borderRadius: 10, padding: 4,
    },
    qtyBtn: {
        width: 28, height: 28, borderRadius: 8,
        backgroundColor: BRAND.primary,
        justifyContent: 'center', alignItems: 'center',
    },
    qtyBtnText: { color: BRAND.accent, fontSize: 18, fontWeight: '700', lineHeight: 22 },
    qtyValue: { color: BRAND.white, fontSize: 14, fontWeight: '700', marginHorizontal: 6 },
    removeBtn: {
        width: 28, height: 28, borderRadius: 14,
        backgroundColor: 'rgba(233,69,96,0.15)',
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: BRAND.red,
    },
    summary: {
        backgroundColor: BRAND.card, margin: 4, borderRadius: 20,
        padding: 20, gap: 12,
    },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    summaryLabel: { color: BRAND.subtext, fontSize: 14 },
    summaryValue: { color: BRAND.text, fontSize: 14, fontWeight: '600' },
    totalRow: {
        borderTopWidth: 1, borderTopColor: BRAND.surface,
        paddingTop: 12, marginTop: 4,
    },
    totalLabel: { color: BRAND.white, fontSize: 16, fontWeight: '800' },
    totalValue: { color: BRAND.accent, fontSize: 20, fontWeight: '800' },
    checkoutBtn: {
        backgroundColor: BRAND.accent, borderRadius: 14,
        paddingVertical: 16, alignItems: 'center',
        flexDirection: 'row', justifyContent: 'center', gap: 10,
        marginTop: 8,
        shadowColor: BRAND.accent, shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4, shadowRadius: 10, elevation: 6,
    },
    checkoutBtnText: { color: BRAND.primary, fontWeight: '800', fontSize: 16 },
    emptyTitle: { color: BRAND.white, fontSize: 22, fontWeight: '800' },
    emptySubtitle: { color: BRAND.subtext, fontSize: 14, textAlign: 'center', lineHeight: 22 },
    actionBtn: {
        backgroundColor: BRAND.accent, paddingHorizontal: 32, paddingVertical: 14,
        borderRadius: 14, marginTop: 8,
        shadowColor: BRAND.accent, shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4, shadowRadius: 10, elevation: 6,
    },
    actionBtnText: { color: BRAND.primary, fontWeight: '800', fontSize: 15 },
});
