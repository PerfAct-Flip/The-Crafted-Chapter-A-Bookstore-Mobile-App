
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
  RefreshControl,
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

function BookCard({ item, onPress, isFavorite }: { item: any; onPress: () => void; isFavorite: boolean }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () =>
    Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true, speed: 30 }).start();
  const handlePressOut = () =>
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 30 }).start();

  return (
    <Animated.View style={[styles.cardWrapper, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
        style={styles.card}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: item.coverImage || 'https://via.placeholder.com/200x280/1a1a2e/E8A87C?text=Book' }}
            style={styles.bookImage}
            resizeMode="cover"
          />
          {isFavorite && (
            <View style={styles.favBadge}>
              <IconSymbol name="heart.fill" size={12} color="#fff" />
            </View>
          )}
          <View style={styles.priceOverlay}>
            <Text style={styles.priceOverlayText}>${item.price}</Text>
          </View>
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.cardAuthor} numberOfLines={1}>{item.author}</Text>
          {item.genres?.length > 0 && (
            <View style={styles.genreTag}>
              <Text style={styles.genreTagText} numberOfLines={1}>{item.genres[0]}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const headerAnim = useRef(new Animated.Value(0)).current;

  const fetchBooks = async () => {
    try {
      const data = await api.getProducts();
      setBooks(data);
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBooks();
    Animated.timing(headerAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, []);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    fetchBooks();
  }, []);

  const renderBookItem = ({ item, index }: { item: any; index: number }) => {
    const isFavorite = user?.favorites?.includes(item._id);
    return (
      <BookCard
        item={item}
        isFavorite={isFavorite}
        onPress={() => router.push({ pathname: '/product/[id]', params: { id: item._id } } as any)}
      />
    );
  };

  if (loading || authLoading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={BRAND.accent} />
        <Text style={styles.loadingText}>Loading library...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={BRAND.primary} />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: headerAnim }]}>
        <View>
          <Text style={styles.greeting}>
            {user ? `Hello, ${user.name?.split(' ')[0] || 'Reader'} 👋` : 'Welcome 👋'}
          </Text>
          <Text style={styles.headerTitle}>Discover Books</Text>
        </View>
        <TouchableOpacity
          style={styles.headerAction}
          onPress={() => user ? router.push('/(tabs)/explore' as any) : router.push('/login')}
        >
          {user ? (
            <View style={styles.avatarBadge}>
              <Text style={styles.avatarInitial}>{user.name?.[0]?.toUpperCase() || 'U'}</Text>
            </View>
          ) : (
            <View style={styles.loginBtn}>
              <Text style={styles.loginBtnText}>Login</Text>
            </View>
          )}
        </TouchableOpacity>
      </Animated.View>

      {/* Stats bar */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{books.length}</Text>
          <Text style={styles.statLabel}>Books</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{user?.favorites?.length || 0}</Text>
          <Text style={styles.statLabel}>Favorites</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{[...new Set(books.flatMap((b: any) => b.genres || []))].length}</Text>
          <Text style={styles.statLabel}>Genres</Text>
        </View>
      </View>

      {/* Section label */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>All Books</Text>
        <Text style={styles.sectionCount}>{books.length} titles</Text>
      </View>

      <FlatList
        data={books}
        keyExtractor={(item) => item._id}
        renderItem={renderBookItem}
        contentContainerStyle={styles.listContainer}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={BRAND.accent}
            colors={[BRAND.accent]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📚</Text>
            <Text style={styles.emptyText}>No books found</Text>
            <Text style={styles.emptySubtext}>Pull down to refresh</Text>
          </View>
        }
      />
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
  header: {
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 16 : 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: BRAND.primary,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    color: BRAND.subtext,
    fontSize: 13,
    marginBottom: 4,
  },
  headerTitle: {
    color: BRAND.white,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  headerAction: {},
  avatarBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: BRAND.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    color: BRAND.primary,
    fontSize: 18,
    fontWeight: '800',
  },
  loginBtn: {
    backgroundColor: BRAND.accent,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  loginBtnText: {
    color: BRAND.primary,
    fontWeight: '700',
    fontSize: 13,
  },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: BRAND.card,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'space-around',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    color: BRAND.accent,
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    color: BRAND.subtext,
    fontSize: 11,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: BRAND.surface,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 12,
  },
  sectionTitle: {
    color: BRAND.white,
    fontSize: 18,
    fontWeight: '700',
  },
  sectionCount: {
    color: BRAND.subtext,
    fontSize: 13,
  },
  listContainer: {
    paddingHorizontal: 12,
    paddingBottom: 30,
    gap: 0,
  },
  cardWrapper: {
    width: CARD_WIDTH,
    margin: 6,
  },
  card: {
    backgroundColor: BRAND.card,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  imageContainer: {
    position: 'relative',
  },
  bookImage: {
    width: '100%',
    height: 200,
  },
  favBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: BRAND.red,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  priceOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  priceOverlayText: {
    color: BRAND.accent,
    fontWeight: '800',
    fontSize: 15,
  },
  cardBody: {
    padding: 10,
    gap: 4,
  },
  cardTitle: {
    color: BRAND.white,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  cardAuthor: {
    color: BRAND.subtext,
    fontSize: 11,
  },
  genreTag: {
    marginTop: 4,
    alignSelf: 'flex-start',
    backgroundColor: BRAND.surface,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  genreTagText: {
    color: BRAND.accent,
    fontSize: 10,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: 8,
  },
  emptyIcon: {
    fontSize: 48,
  },
  emptyText: {
    color: BRAND.text,
    fontSize: 18,
    fontWeight: '700',
  },
  emptySubtext: {
    color: BRAND.subtext,
    fontSize: 14,
  },
});
