
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    KeyboardAvoidingView,
    Platform,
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

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { login } = useAuth();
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

    const handleLogin = async () => {
        if (!email || !password) {
            setError('Please fill in all fields');
            shakeError();
            return;
        }

        setError(null);
        setLoading(true);
        try {
            const result = await login(email, password);
            console.log('Login result:', JSON.stringify(result));
            if (result.success) {
                // Dismiss the modal back to the tabs that are underneath
                if (router.canDismiss()) {
                    router.dismissAll();
                } else {
                    router.replace('/(tabs)');
                }
            } else {
                setError(result.message || 'Invalid credentials');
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

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.kav}
            >
                {/* Top decorative circles */}
                <View style={styles.decorCircle1} />
                <View style={styles.decorCircle2} />

                <View style={styles.content}>
                    {/* Logo */}
                    <View style={styles.logoWrap}>
                        <Text style={styles.logoEmoji}>📖</Text>
                    </View>
                    <Text style={styles.appName}>Bookstore</Text>
                    <Text style={styles.tagline}>Your next great read awaits</Text>

                    {/* Error box */}
                    {error && (
                        <Animated.View
                            style={[styles.errorBox, { transform: [{ translateX: shakeAnim }] }]}
                        >
                            <IconSymbol name="exclamationmark.triangle.fill" size={16} color={BRAND.red} />
                            <Text style={styles.errorText}>{error}</Text>
                        </Animated.View>
                    )}

                    {/* Inputs */}
                    <View style={styles.form}>
                        <InputField
                            placeholder="Email address"
                            value={email}
                            onChangeText={(t) => { setEmail(t); setError(null); }}
                            keyboardType="email-address"
                            icon="magnifyingglass"
                        />
                        <InputField
                            placeholder="Password"
                            value={password}
                            onChangeText={(t) => { setPassword(t); setError(null); }}
                            secureTextEntry
                            icon="gear"
                        />
                    </View>

                    {/* Login button */}
                    <TouchableOpacity
                        style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
                        onPress={handleLogin}
                        disabled={loading}
                        activeOpacity={0.85}
                    >
                        {loading ? (
                            <ActivityIndicator color={BRAND.primary} />
                        ) : (
                            <Text style={styles.loginBtnText}>Sign In</Text>
                        )}
                    </TouchableOpacity>

                    {/* Divider */}
                    <View style={styles.dividerRow}>
                        <View style={styles.divider} />
                        <Text style={styles.dividerText}>or</Text>
                        <View style={styles.divider} />
                    </View>

                    {/* Guest button */}
                    <TouchableOpacity
                        style={styles.guestBtn}
                        onPress={() => {
                            if (router.canDismiss()) {
                                router.dismissAll();
                            } else {
                                router.replace('/(tabs)');
                            }
                        }}
                    >
                        <Text style={styles.guestBtnText}>Continue as Guest</Text>
                    </TouchableOpacity>

                    {/* Register link */}
                    <View style={styles.registerRow}>
                        <Text style={styles.registerPrompt}>Don't have an account? </Text>
                        <TouchableOpacity onPress={() => router.push('/register')}>
                            <Text style={styles.registerLink}>Create one</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: BRAND.bg,
    },
    kav: {
        flex: 1,
    },
    decorCircle1: {
        position: 'absolute',
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: BRAND.primary,
        top: -100,
        right: -80,
        opacity: 0.8,
    },
    decorCircle2: {
        position: 'absolute',
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: BRAND.surface,
        top: 40,
        right: -60,
        opacity: 0.5,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 28,
        paddingBottom: 32,
        gap: 0,
    },
    logoWrap: {
        width: 80,
        height: 80,
        borderRadius: 24,
        backgroundColor: BRAND.card,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        alignSelf: 'center',
        borderWidth: 1,
        borderColor: BRAND.surface,
        shadowColor: BRAND.accent,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 6,
    },
    logoEmoji: {
        fontSize: 36,
    },
    appName: {
        color: BRAND.white,
        fontSize: 32,
        fontWeight: '800',
        textAlign: 'center',
        letterSpacing: 0.5,
        marginBottom: 6,
    },
    tagline: {
        color: BRAND.subtext,
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 32,
    },
    errorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: 'rgba(233,69,96,0.12)',
        borderWidth: 1,
        borderColor: BRAND.red,
        padding: 12,
        borderRadius: 12,
        marginBottom: 16,
    },
    errorText: {
        color: BRAND.red,
        fontSize: 13,
        flex: 1,
        fontWeight: '500',
    },
    form: {
        gap: 14,
        marginBottom: 24,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: BRAND.card,
        borderRadius: 14,
        paddingHorizontal: 16,
        paddingVertical: 4,
        borderWidth: 1.5,
        gap: 12,
    },
    textInput: {
        flex: 1,
        color: BRAND.text,
        fontSize: 15,
        paddingVertical: 14,
    },
    loginBtn: {
        backgroundColor: BRAND.accent,
        borderRadius: 14,
        paddingVertical: 16,
        alignItems: 'center',
        marginBottom: 20,
        shadowColor: BRAND.accent,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
    },
    loginBtnDisabled: {
        opacity: 0.65,
    },
    loginBtnText: {
        color: BRAND.primary,
        fontWeight: '800',
        fontSize: 17,
        letterSpacing: 0.3,
    },
    dividerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 20,
    },
    divider: {
        flex: 1,
        height: 1,
        backgroundColor: BRAND.surface,
    },
    dividerText: {
        color: BRAND.subtext,
        fontSize: 13,
    },
    guestBtn: {
        borderWidth: 1.5,
        borderColor: BRAND.surface,
        borderRadius: 14,
        paddingVertical: 15,
        alignItems: 'center',
    },
    guestBtnText: {
        color: BRAND.subtext,
        fontWeight: '600',
        fontSize: 15,
    },
    registerRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
    },
    registerPrompt: {
        color: BRAND.subtext,
        fontSize: 14,
    },
    registerLink: {
        color: BRAND.accent,
        fontSize: 14,
        fontWeight: '700',
    },
});

