
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
    Image,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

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

export default function ProductDetailsScreen() {
    const { id } = useLocalSearchParams();
    const [book, setBook] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [favoriting, setFavoriting] = useState(false);
    const { user, updateFavorites } = useAuth();
    const router = useRouter();

    const scrollY = useRef(new Animated.Value(0)).current;
    const heartScale = useRef(new Animated.Value(1)).current;
    const contentAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        fetchBookDetails();
    }, [id]);

    const fetchBookDetails = async () => {
        try {
            const data = await api.getProductById(id as string);
            setBook(data);
            Animated.timing(contentAnim, { toValue: 1, duration: 500, delay: 100, useNativeDriver: true }).start();
        } catch (error) {
            console.error('Error fetching book details:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleFavorite = async () => {
        if (!user) {
            Alert.alert('Login Required', 'Please login to save favorites', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Login', onPress: () => router.push('/login') },
            ]);
            return;
        }
        setFavoriting(true);
        Animated.sequence([
            Animated.spring(heartScale, { toValue: 1.4, useNativeDriver: true, speed: 50 }),
            Animated.spring(heartScale, { toValue: 1, useNativeDriver: true, speed: 50 }),
        ]).start();
        try {
            await updateFavorites(id as string);
        } catch (error) {
            Alert.alert('Error', 'Could not update favorites');
        } finally {
            setFavoriting(false);
        }
    };

    const imageOpacity = scrollY.interpolate({ inputRange: [0, 180], outputRange: [1, 0.4], extrapolate: 'clamp' });
    const imageScale = scrollY.interpolate({ inputRange: [-80, 0], outputRange: [1.15, 1], extrapolate: 'clamp' });

    if (loading) {
        return (
            <View style={styles.loadingScreen}>
                <StatusBar barStyle="light-content" backgroundColor={BRAND.bg} />
                <ActivityIndicator size="large" color={BRAND.accent} />
                <Text style={styles.loadingText}>Loading book...</Text>
            </View>
        );
    }

    if (!book) {
        return (
            <View style={styles.loadingScreen}>
                <Text style={{ fontSize: 48 }}>😔</Text>
                <Text style={styles.notFoundText}>Book not found</Text>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Text style={styles.backBtnText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const isFavorite = user?.favorites?.includes(book._id);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

            {/* Floating back button */}
            <TouchableOpacity style={styles.floatingBack} onPress={() => router.back()}>
                <IconSymbol name="arrow.left" size={20} color={BRAND.white} />
            </TouchableOpacity>

            {/* Floating favorite button */}
            <Animated.View style={[styles.floatingFav, { transform: [{ scale: heartScale }] }]}>
                <TouchableOpacity onPress={handleToggleFavorite} disabled={favoriting}>
                    <IconSymbol
                        name={isFavorite ? 'heart.fill' : 'heart'}
                        size={22}
                        color={isFavorite ? BRAND.red : BRAND.white}
                    />
                </TouchableOpacity>
            </Animated.View>

            <Animated.ScrollView
                showsVerticalScrollIndicator={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                scrollEventThrottle={16}
            >
                {/* Hero Image */}
                <Animated.View style={[styles.heroContainer, { opacity: imageOpacity, transform: [{ scale: imageScale }] }]}>
                    <Image
                        source={{ uri: book.coverImage || 'https://via.placeholder.com/400x560/1a1a2e/E8A87C?text=Book+Cover' }}
                        style={styles.heroImage}
                        resizeMode="cover"
                    />
                    {/* gradient overlay */}
                    <View style={styles.heroOverlay} />
                </Animated.View>

                {/* Content card */}
                <Animated.View style={[styles.contentCard, { opacity: contentAnim, transform: [{ translateY: contentAnim.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }] }]}>

                    {/* Genre pills */}
                    {book.genres?.length > 0 && (
                        <View style={styles.genresRow}>
                            {book.genres.slice(0, 3).map((genre: string, i: number) => (
                                <View key={i} style={styles.genrePill}>
                                    <Text style={styles.genrePillText}>{genre}</Text>
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Title and author */}
                    <Text style={styles.bookTitle}>{book.title}</Text>
                    <Text style={styles.bookAuthor}>by {book.author}</Text>

                    {/* Price section */}
                    <View style={styles.priceRow}>
                        <View style={styles.priceBadge}>
                            <Text style={styles.priceLabel}>Price</Text>
                            <Text style={styles.priceValue}>${book.price}</Text>
                        </View>
                        {user?.favorites?.includes(book._id) && (
                            <View style={styles.savedBadge}>
                                <IconSymbol name="heart.fill" size={12} color={BRAND.red} />
                                <Text style={styles.savedText}>Saved</Text>
                            </View>
                        )}
                    </View>

                    {/* Divider */}
                    <View style={styles.divider} />

                    {/* Description */}
                    <Text style={styles.sectionLabel}>About this book</Text>
                    <Text style={styles.description}>{book.description || 'No description available.'}</Text>

                    {/* Action buttons */}
                    <View style={styles.actionRow}>
                        <TouchableOpacity
                            style={styles.favoriteActionBtn}
                            onPress={handleToggleFavorite}
                            disabled={favoriting}
                        >
                            <IconSymbol
                                name={isFavorite ? 'heart.fill' : 'heart'}
                                size={18}
                                color={isFavorite ? BRAND.red : BRAND.accent}
                            />
                            <Text style={[styles.favoriteActionText, { color: isFavorite ? BRAND.red : BRAND.accent }]}>
                                {isFavorite ? 'Saved' : 'Save'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.cartBtn}>
                            <IconSymbol name="cart.fill" size={18} color={BRAND.primary} />
                            <Text style={styles.cartBtnText}>Add to Cart</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={{ height: 40 }} />
                </Animated.View>
            </Animated.ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: BRAND.bg,
    },
    loadingScreen: {
        flex: 1,
        backgroundColor: BRAND.bg,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 16,
    },
    loadingText: {
        color: BRAND.subtext,
        fontSize: 14,
    },
    notFoundText: {
        color: BRAND.text,
        fontSize: 20,
        fontWeight: '700',
    },
    backBtn: {
        marginTop: 12,
        backgroundColor: BRAND.accent,
        paddingHorizontal: 24,
        paddingVertical: 10,
        borderRadius: 20,
    },
    backBtnText: {
        color: BRAND.primary,
        fontWeight: '700',
    },
    floatingBack: {
        position: 'absolute',
        top: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 12 : 56,
        left: 16,
        zIndex: 100,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    floatingFav: {
        position: 'absolute',
        top: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 12 : 56,
        right: 16,
        zIndex: 100,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    heroContainer: {
        width: '100%',
        height: 420,
        position: 'relative',
    },
    heroImage: {
        width: '100%',
        height: '100%',
    },
    heroOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'transparent',
        // Visual gradient using border trick:
        borderTopColor: 'transparent',
        borderBottomColor: 'rgba(13,13,26,0.9)',
    },
    contentCard: {
        backgroundColor: BRAND.bg,
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        marginTop: -32,
        paddingTop: 28,
        paddingHorizontal: 24,
        minHeight: 500,
    },
    genresRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 16,
    },
    genrePill: {
        backgroundColor: BRAND.surface,
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 5,
    },
    genrePillText: {
        color: BRAND.accent,
        fontSize: 12,
        fontWeight: '600',
    },
    bookTitle: {
        color: BRAND.white,
        fontSize: 26,
        fontWeight: '800',
        lineHeight: 34,
        letterSpacing: 0.2,
        marginBottom: 6,
    },
    bookAuthor: {
        color: BRAND.subtext,
        fontSize: 15,
        fontStyle: 'italic',
        marginBottom: 20,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 20,
    },
    priceBadge: {
        backgroundColor: BRAND.card,
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderLeftWidth: 3,
        borderLeftColor: BRAND.accent,
    },
    priceLabel: {
        color: BRAND.subtext,
        fontSize: 11,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    priceValue: {
        color: BRAND.accent,
        fontSize: 22,
        fontWeight: '800',
        marginTop: 2,
    },
    savedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: 'rgba(233,69,96,0.15)',
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderWidth: 1,
        borderColor: BRAND.red,
    },
    savedText: {
        color: BRAND.red,
        fontSize: 12,
        fontWeight: '600',
    },
    divider: {
        height: 1,
        backgroundColor: BRAND.card,
        marginBottom: 20,
    },
    sectionLabel: {
        color: BRAND.accent,
        fontSize: 13,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 10,
    },
    description: {
        color: BRAND.subtext,
        fontSize: 15,
        lineHeight: 26,
        marginBottom: 30,
    },
    actionRow: {
        flexDirection: 'row',
        gap: 12,
    },
    favoriteActionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        borderWidth: 1.5,
        borderColor: BRAND.accent,
        borderRadius: 14,
        paddingVertical: 14,
    },
    favoriteActionText: {
        fontWeight: '700',
        fontSize: 15,
    },
    cartBtn: {
        flex: 2,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: BRAND.accent,
        borderRadius: 14,
        paddingVertical: 14,
        shadowColor: BRAND.accent,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
        elevation: 6,
    },
    cartBtnText: {
        color: BRAND.primary,
        fontWeight: '800',
        fontSize: 15,
    },
});
