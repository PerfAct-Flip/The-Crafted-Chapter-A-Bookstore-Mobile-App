
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRouter } from 'expo-router';
import React, { useRef } from 'react';
import {
  Alert,
  Animated,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';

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

function MenuItem({
  icon,
  label,
  sublabel,
  iconColor,
  onPress,
  danger = false,
}: {
  icon: any;
  label: string;
  sublabel?: string;
  iconColor?: string;
  onPress?: () => void;
  danger?: boolean;
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const handleIn = () =>
    Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true, speed: 50 }).start();
  const handleOut = () =>
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 50 }).start();

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={styles.menuItem}
        onPress={onPress}
        onPressIn={handleIn}
        onPressOut={handleOut}
        activeOpacity={1}
      >
        <View style={[styles.menuIconWrap, { backgroundColor: (iconColor || BRAND.accent) + '22' }]}>
          <IconSymbol name={icon} size={20} color={iconColor || BRAND.accent} />
        </View>
        <View style={styles.menuTextBlock}>
          <Text style={[styles.menuLabel, danger && { color: BRAND.red }]}>{label}</Text>
          {sublabel && <Text style={styles.menuSub}>{sublabel}</Text>}
        </View>
        {!danger && <IconSymbol name="chevron.right" size={16} color={BRAND.subtext} />}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/login');
        },
      },
    ]);
  };

  if (!user) {
    return (
      <View style={styles.guestScreen}>
        <StatusBar barStyle="light-content" backgroundColor={BRAND.bg} />
        <View style={styles.guestIconWrap}>
          <IconSymbol name="person.crop.circle" size={80} color={BRAND.subtext} />
        </View>
        <Text style={styles.guestTitle}>You're browsing as a guest</Text>
        <Text style={styles.guestSub}>Login to see your profile, favorites, and order history.</Text>
        <TouchableOpacity style={styles.guestLoginBtn} onPress={() => router.push('/login')}>
          <Text style={styles.guestLoginBtnText}>Login to Account</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push('/(tabs)' as any)}>
          <Text style={styles.guestContinueText}>Continue Browsing →</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const initial = user.name?.[0]?.toUpperCase() || 'U';
  const favoriteCount = user.favorites?.length || 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={BRAND.primary} />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header / Hero */}
        <View style={styles.hero}>
          <View style={styles.avatarRing}>
            <View style={styles.avatar}>
              <Text style={styles.avatarInitial}>{initial}</Text>
            </View>
          </View>
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>

          {/* Quick stats */}
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statNum}>{favoriteCount}</Text>
              <Text style={styles.statLbl}>Favorites</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statNum}>0</Text>
              <Text style={styles.statLbl}>Orders</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statNum}>0</Text>
              <Text style={styles.statLbl}>Reviews</Text>
            </View>
          </View>
        </View>

        {/* Account section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My Library</Text>
          <View style={styles.menuGroup}>
            <MenuItem
              icon="heart.fill"
              label="My Favorites"
              sublabel={`${favoriteCount} saved book${favoriteCount !== 1 ? 's' : ''}`}
              iconColor={BRAND.red}
            />
            <MenuItem
              icon="cart.fill"
              label="Order History"
              sublabel="View past purchases"
              iconColor="#4ECDC4"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.menuGroup}>
            <MenuItem
              icon="bell.fill"
              label="Notifications"
              sublabel="Manage your alerts"
              iconColor="#F7B731"
            />
            <MenuItem
              icon="gear"
              label="Account Settings"
              sublabel="Edit profile & password"
              iconColor={BRAND.accent}
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.menuGroup}>
            <MenuItem
              icon="xmark"
              label="Logout"
              iconColor={BRAND.red}
              onPress={handleLogout}
              danger
            />
          </View>
        </View>

        <Text style={styles.version}>Bookstore v1.0.0</Text>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BRAND.bg,
  },
  guestScreen: {
    flex: 1,
    backgroundColor: BRAND.bg,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 14,
  },
  guestIconWrap: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: BRAND.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  guestTitle: {
    color: BRAND.white,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  guestSub: {
    color: BRAND.subtext,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
  },
  guestLoginBtn: {
    backgroundColor: BRAND.accent,
    paddingHorizontal: 36,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 8,
    shadowColor: BRAND.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  guestLoginBtnText: {
    color: BRAND.primary,
    fontWeight: '800',
    fontSize: 16,
  },
  guestContinueText: {
    color: BRAND.subtext,
    fontSize: 14,
  },
  hero: {
    backgroundColor: BRAND.primary,
    alignItems: 'center',
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 24 : 70,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  avatarRing: {
    padding: 4,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: BRAND.accent,
    marginBottom: 14,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: BRAND.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    color: BRAND.accent,
    fontSize: 34,
    fontWeight: '800',
  },
  userName: {
    color: BRAND.white,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  userEmail: {
    color: BRAND.subtext,
    fontSize: 13,
    marginTop: 4,
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: BRAND.card,
    borderRadius: 16,
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statNum: {
    color: BRAND.accent,
    fontSize: 20,
    fontWeight: '800',
  },
  statLbl: {
    color: BRAND.subtext,
    fontSize: 11,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: BRAND.surface,
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  sectionTitle: {
    color: BRAND.subtext,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 10,
    marginLeft: 4,
  },
  menuGroup: {
    backgroundColor: BRAND.card,
    borderRadius: 16,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: BRAND.surface,
  },
  menuIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuTextBlock: {
    flex: 1,
  },
  menuLabel: {
    color: BRAND.text,
    fontSize: 15,
    fontWeight: '600',
  },
  menuSub: {
    color: BRAND.subtext,
    fontSize: 12,
    marginTop: 1,
  },
  version: {
    textAlign: 'center',
    color: BRAND.surface,
    fontSize: 12,
    marginTop: 24,
  },
});
