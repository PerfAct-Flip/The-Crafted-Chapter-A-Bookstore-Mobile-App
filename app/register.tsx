
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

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

function InputField({
    placeholder,
    value,
    onChangeText,
    secureTextEntry = false,
    keyboardType = 'default' as any,
    icon,
}: {
    placeholder: string;
    value: string;
    onChangeText: (t: string) => void;
    secureTextEntry?: boolean;
    keyboardType?: any;
    icon: any;
}) {
    const [focused, setFocused] = useState(false);
    const borderAnim = useRef(new Animated.Value(0)).current;

    const handleFocus = () => {
        setFocused(true);
        Animated.timing(borderAnim, { toValue: 1, duration: 200, useNativeDriver: false }).start();
    };
    const handleBlur = () => {
        setFocused(false);
        Animated.timing(borderAnim, { toValue: 0, duration: 200, useNativeDriver: false }).start();
    };

    const borderColor = borderAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [BRAND.surface, BRAND.accent],
    });

    return (
        <Animated.View style={[styles.inputWrapper, { borderColor }]}>
            <IconSymbol name={icon} size={18} color={focused ? BRAND.accent : BRAND.subtext} />
            <TextInput
                style={styles.textInput}
                placeholder={placeholder}
                placeholderTextColor={BRAND.subtext}
                value={value}
                onChangeText={onChangeText}
                onFocus={handleFocus}
                onBlur={handleBlur}
                secureTextEntry={secureTextEntry}
                keyboardType={keyboardType}
                autoCapitalize="none"
            />
        </Animated.View>
    );
}

export default function RegisterScreen() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { register } = useAuth();
    const router = useRouter();

    const shakeAnim = useRef(new Animated.Value(0)).current;

    const shakeError = () => {
        Animated.sequence([
            Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
        ]).start();
    };

    const handleRegister = async () => {
        if (!name || !email || !password || !confirmPassword) {
            setError('Please fill in all fields');
            shakeError();
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            shakeError();
            return;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            shakeError();
            return;
        }

        setError(null);
        setLoading(true);
        try {
            const result = await register(name, email, password);
            if (result.success) {
                if (router.canDismiss()) {
                    router.dismissAll();
                } else {
                    router.replace('/(tabs)');
                }
            } else {
                setError(result.message || 'Registration failed');
                shakeError();
            }
        } catch (err) {
            setError('Network error. Please try again.');
            shakeError();
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={BRAND.bg} />

            {/* Floating back */}
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                <IconSymbol name="arrow.left" size={20} color={BRAND.white} />
            </TouchableOpacity>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.kav}
            >
                <View style={styles.decorCircle1} />
                <View style={styles.decorCircle2} />

                <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                    {/* Logo */}
                    <View style={styles.logoWrap}>
                        <Text style={styles.logoEmoji}>📚</Text>
                    </View>
                    <Text style={styles.appName}>Create Account</Text>
                    <Text style={styles.tagline}>Join the reading community today</Text>

                    {/* Error */}
                    {error && (
                        <Animated.View style={[styles.errorBox, { transform: [{ translateX: shakeAnim }] }]}>
                            <IconSymbol name="exclamationmark.triangle.fill" size={16} color={BRAND.red} />
                            <Text style={styles.errorText}>{error}</Text>
                        </Animated.View>
                    )}

                    {/* Inputs */}
                    <View style={styles.form}>
                        <InputField
                            placeholder="Full Name"
                            value={name}
                            onChangeText={(t) => { setName(t); setError(null); }}
                            icon="person.fill"
                        />
                        <InputField
                            placeholder="Email address"
                            value={email}
                            onChangeText={(t) => { setEmail(t); setError(null); }}
                            keyboardType="email-address"
                            icon="magnifyingglass"
                        />
                        <InputField
                            placeholder="Password (min. 6 characters)"
                            value={password}
                            onChangeText={(t) => { setPassword(t); setError(null); }}
                            secureTextEntry
                            icon="gear"
                        />
                        <InputField
                            placeholder="Confirm Password"
                            value={confirmPassword}
                            onChangeText={(t) => { setConfirmPassword(t); setError(null); }}
                            secureTextEntry
                            icon="checkmark"
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.registerBtn, loading && styles.btnDisabled]}
                        onPress={handleRegister}
                        disabled={loading}
                        activeOpacity={0.85}
                    >
                        {loading ? (
                            <ActivityIndicator color={BRAND.primary} />
                        ) : (
                            <Text style={styles.registerBtnText}>Create Account</Text>
                        )}
                    </TouchableOpacity>

                    <View style={styles.loginRow}>
                        <Text style={styles.loginPrompt}>Already have an account? </Text>
                        <TouchableOpacity onPress={() => router.back()}>
                            <Text style={styles.loginLink}>Sign In</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: BRAND.bg },
    kav: { flex: 1 },
    backBtn: {
        position: 'absolute',
        top: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 12 : 56,
        left: 16,
        zIndex: 10,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.08)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    decorCircle1: {
        position: 'absolute',
        width: 300, height: 300, borderRadius: 150,
        backgroundColor: BRAND.primary,
        top: -100, right: -80, opacity: 0.8,
    },
    decorCircle2: {
        position: 'absolute',
        width: 200, height: 200, borderRadius: 100,
        backgroundColor: BRAND.surface,
        top: 40, right: -60, opacity: 0.5,
    },
    scroll: {
        paddingHorizontal: 28,
        paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 70 : 120,
        paddingBottom: 40,
    },
    logoWrap: {
        width: 72, height: 72, borderRadius: 20,
        backgroundColor: BRAND.card,
        justifyContent: 'center', alignItems: 'center',
        marginBottom: 20, alignSelf: 'center',
        borderWidth: 1, borderColor: BRAND.surface,
    },
    logoEmoji: { fontSize: 32 },
    appName: {
        color: BRAND.white, fontSize: 28, fontWeight: '800',
        textAlign: 'center', letterSpacing: 0.3, marginBottom: 6,
    },
    tagline: {
        color: BRAND.subtext, fontSize: 14,
        textAlign: 'center', marginBottom: 28,
    },
    errorBox: {
        flexDirection: 'row', alignItems: 'center', gap: 8,
        backgroundColor: 'rgba(233,69,96,0.12)',
        borderWidth: 1, borderColor: BRAND.red,
        padding: 12, borderRadius: 12, marginBottom: 16,
    },
    errorText: { color: BRAND.red, fontSize: 13, flex: 1, fontWeight: '500' },
    form: { gap: 12, marginBottom: 24 },
    inputWrapper: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: BRAND.card,
        borderRadius: 14, paddingHorizontal: 16,
        paddingVertical: 4, borderWidth: 1.5, gap: 12,
    },
    textInput: { flex: 1, color: BRAND.text, fontSize: 15, paddingVertical: 14 },
    registerBtn: {
        backgroundColor: BRAND.accent, borderRadius: 14,
        paddingVertical: 16, alignItems: 'center', marginBottom: 20,
        shadowColor: BRAND.accent, shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4, shadowRadius: 12, elevation: 8,
    },
    btnDisabled: { opacity: 0.65 },
    registerBtnText: {
        color: BRAND.primary, fontWeight: '800', fontSize: 17, letterSpacing: 0.3,
    },
    loginRow: {
        flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    },
    loginPrompt: { color: BRAND.subtext, fontSize: 14 },
    loginLink: { color: BRAND.accent, fontSize: 14, fontWeight: '700' },
});
