
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    Dimensions,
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
import { api } from '../../services/api';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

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
};

export default function FavoritesScreen() {
    const { user, updateFavorites, loading: authLoading } = useAuth();
    const [favoriteBooks, setFavoriteBooks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (!authLoading) {
            loadFavorites();
        }
    }, [user, authLoading]);

    const loadFavorites = async () => {
        if (!user?.favorites?.length) {
            setFavoriteBooks([]);
            setLoading(false);
            Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
            return;
        }
        setLoading(true);
        try {
            // Fetch all products and filter to favorites
            const all = await api.getProducts();
            const favs = all.filter((b: any) => user.favorites.includes(b._id));
            setFavoriteBooks(favs);
        } catch (e) {
            console.error('Failed to load favorites', e);
        } finally {
            setLoading(false);
            Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
        }
    };

    const handleUnfavorite = async (bookId: string) => {
        try {
            await updateFavorites(bookId);
            setFavoriteBooks(prev => prev.filter(b => b._id !== bookId));
        } catch (e) {
            console.error('Unfavorite failed', e);
        }
    };

    // Not logged in
    if (!authLoading && !user) {
        return (
            <View style={styles.centerScreen}>
                <StatusBar barStyle="light-content" />
                <Text style={{ fontSize: 56 }}>❤️</Text>
                <Text style={styles.emptyTitle}>Your Favorites</Text>
                <Text style={styles.emptySubtitle}>Login to save and view your favorite books</Text>
                <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/login')}>
                    <Text style={styles.actionBtnText}>Login to Continue</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (loading || authLoading) {
        return (
            <View style={styles.centerScreen}>
                <StatusBar barStyle="light-content" />
                <ActivityIndicator size="large" color={BRAND.accent} />
                <Text style={styles.loadingText}>Loading favorites...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={BRAND.primary} />

            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>My Favorites</Text>
                    <Text style={styles.headerSub}>{favoriteBooks.length} saved book{favoriteBooks.length !== 1 ? 's' : ''}</Text>
                </View>
                <View style={styles.heartIcon}>
                    <IconSymbol name="heart.fill" size={22} color={BRAND.red} />
                </View>
            </View>

            {favoriteBooks.length === 0 ? (
                <Animated.View style={[styles.emptyState, { opacity: fadeAnim }]}>
                    <Text style={{ fontSize: 64 }}>📖</Text>
                    <Text style={styles.emptyTitle}>No favorites yet</Text>
                    <Text style={styles.emptySubtitle}>Tap the heart on any book to save it here</Text>
                    <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/(tabs)')}>
                        <Text style={styles.actionBtnText}>Browse Books</Text>
                    </TouchableOpacity>
                </Animated.View>
            ) : (
                <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
                    <FlatList
                        data={favoriteBooks}
                        keyExtractor={(item) => item._id}
                        numColumns={2}
                        contentContainerStyle={styles.list}
                        showsVerticalScrollIndicator={false}
                        renderItem={({ item }) => (
                            <View style={styles.card}>
                                <TouchableOpacity
                                    onPress={() => router.push({ pathname: '/product/[id]', params: { id: item._id } } as any)}
                                    activeOpacity={0.9}
                                >
                                    <Image
                                        source={{ uri: item.coverImage || 'https://via.placeholder.com/200x280/1a1a2e/E8A87C?text=Book' }}
                                        style={styles.cardImage}
                                        resizeMode="cover"
                                    />
                                    <View style={styles.priceTag}>
                                        <Text style={styles.priceText}>${item.price}</Text>
                                    </View>
                                </TouchableOpacity>

                                {/* Unfavorite button */}
                                <TouchableOpacity
                                    style={styles.unfavBtn}
                                    onPress={() => handleUnfavorite(item._id)}
                                >
                                    <IconSymbol name="heart.fill" size={14} color={BRAND.white} />
                                </TouchableOpacity>

                                <View style={styles.cardBody}>
                                    <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
                                    <Text style={styles.cardAuthor} numberOfLines={1}>{item.author}</Text>
                                </View>
                            </View>
                        )}
                    />
                </Animated.View>
            )}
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
    loadingText: { color: BRAND.subtext, fontSize: 14, marginTop: 10 },
    header: {
        backgroundColor: BRAND.primary,
        paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 16 : 60,
        paddingBottom: 20,
        paddingHorizontal: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    headerTitle: { color: BRAND.white, fontSize: 26, fontWeight: '800' },
    headerSub: { color: BRAND.subtext, fontSize: 13, marginTop: 3 },
    heartIcon: {
        width: 44, height: 44, borderRadius: 22,
        backgroundColor: 'rgba(233,69,96,0.15)',
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: BRAND.red,
    },
    list: { padding: 12, paddingBottom: 30 },
    card: {
        width: CARD_WIDTH, margin: 6,
        backgroundColor: BRAND.card,
        borderRadius: 16, overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4, shadowRadius: 8, elevation: 6,
    },
    cardImage: { width: '100%', height: 200 },
    priceTag: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        backgroundColor: 'rgba(0,0,0,0.55)',
        paddingVertical: 5, paddingHorizontal: 10,
    },
    priceText: { color: BRAND.accent, fontWeight: '800', fontSize: 15 },
    unfavBtn: {
        position: 'absolute', top: 8, right: 8,
        backgroundColor: BRAND.red,
        width: 28, height: 28, borderRadius: 14,
        justifyContent: 'center', alignItems: 'center',
    },
    cardBody: { padding: 10, gap: 3 },
    cardTitle: { color: BRAND.white, fontSize: 13, fontWeight: '700', lineHeight: 18 },
    cardAuthor: { color: BRAND.subtext, fontSize: 11 },
    emptyState: {
        flex: 1, justifyContent: 'center', alignItems: 'center',
        padding: 40, gap: 12,
    },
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
