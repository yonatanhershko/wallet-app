import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { signIn } from "../../services/auth";
import { sanitizePassword } from "../../utils/sanitize";
import { COLORS, SIZES } from "../../constants/theme";

export default function LoginScreen() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert("Error", "Please fill in all fields");
            return;
        }
        setLoading(true);
        try {
            await signIn(email, password);
            router.replace("/(tabs)");
        } catch (error) {
            Alert.alert("Login Failed", error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            {/* Background blurs */}
            <View style={styles.bgBlur1} />
            <View style={styles.bgBlur2} />

            <View style={styles.content}>
                {/* Logo & Title */}
                <View style={styles.heroSection}>
                    <View style={styles.logoBox}>
                        <MaterialCommunityIcons
                            name="wallet-outline"
                            size={36}
                            color={COLORS.white}
                        />
                    </View>
                    <Text style={styles.appName}>CashMate</Text>
                    <Text style={styles.subtitle}>
                        Secure access to your neon-lit financial universe.
                    </Text>
                </View>

                {/* Form */}
                <View style={styles.formSection}>
                    {/* Email */}
                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Email Address</Text>
                        <View style={styles.inputWrapper}>
                            <MaterialCommunityIcons
                                name="email-outline"
                                size={22}
                                color="#6B7280"
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.input}
                                placeholder="name@example.com"
                                placeholderTextColor="#6B7280"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                value={email}
                                onChangeText={setEmail}
                            />
                        </View>
                    </View>

                    {/* Password */}
                    <View style={styles.fieldGroup}>
                        <View style={styles.labelRow}>
                            <Text style={styles.label}>Password</Text>
                        </View>
                        <View style={styles.inputWrapper}>
                            <MaterialCommunityIcons
                                name="lock-outline"
                                size={22}
                                color="#6B7280"
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.input}
                                placeholder="••••••••"
                                placeholderTextColor="#6B7280"
                                secureTextEntry={!showPassword}
                                value={password}
                                onChangeText={(text) =>
                                    setPassword(sanitizePassword(text))
                                }
                            />
                            <TouchableOpacity
                                onPress={() => setShowPassword(!showPassword)}
                                style={styles.eyeBtn}
                            >
                                <MaterialCommunityIcons
                                    name={
                                        showPassword
                                            ? "eye-off-outline"
                                            : "eye-outline"
                                    }
                                    size={22}
                                    color="#6B7280"
                                />
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity style={styles.forgotRow}>
                            <Text style={styles.forgotText}>
                                Forgot Password?
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Login Button */}
                    <TouchableOpacity
                        style={styles.loginBtn}
                        onPress={handleLogin}
                        activeOpacity={0.8}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color={COLORS.white} />
                        ) : (
                            <>
                                <Text style={styles.loginBtnText}>Login</Text>
                                <MaterialCommunityIcons
                                    name="arrow-right"
                                    size={20}
                                    color={COLORS.white}
                                />
                            </>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        Don't have an account?{" "}
                    </Text>
                    <TouchableOpacity
                        onPress={() => router.push("/(auth)/register")}
                    >
                        <Text style={styles.signUpLink}>Sign Up</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.backgroundDark,
    },
    bgBlur1: {
        position: "absolute",
        top: "-10%",
        left: "-20%",
        width: "60%",
        height: "40%",
        backgroundColor: "rgba(37,106,244,0.1)",
        borderRadius: 999,
    },
    bgBlur2: {
        position: "absolute",
        bottom: "-10%",
        right: "-20%",
        width: "60%",
        height: "40%",
        backgroundColor: "rgba(147,51,234,0.1)",
        borderRadius: 999,
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        paddingVertical: 32,
        justifyContent: "space-between",
    },
    heroSection: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 48,
        marginBottom: 32,
    },
    logoBox: {
        width: 64,
        height: 64,
        borderRadius: SIZES.radius.lg,
        backgroundColor: COLORS.primary,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 24,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 10,
    },
    appName: {
        fontSize: 36,
        fontWeight: "700",
        color: COLORS.white,
        letterSpacing: -0.5,
        marginBottom: 8,
        textShadowColor: "rgba(37,106,244,0.5)",
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 10,
    },
    subtitle: {
        fontSize: SIZES.md,
        color: COLORS.textSecondary,
        textAlign: "center",
        maxWidth: 280,
    },
    formSection: {
        gap: 20,
        marginBottom: 40,
    },
    fieldGroup: {
        gap: 8,
    },
    labelRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    label: {
        fontSize: SIZES.sm,
        fontWeight: "500",
        color: "#D1D5DB",
        marginLeft: 4,
    },
    inputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: COLORS.surfaceDark,
        borderWidth: 1,
        borderColor: "#374151",
        borderRadius: SIZES.radius.md,
        paddingHorizontal: 16,
        height: 56,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        color: COLORS.white,
        fontSize: SIZES.base,
        height: "100%",
    },
    eyeBtn: {
        padding: 4,
    },
    forgotRow: {
        alignItems: "flex-end",
        marginTop: 4,
    },
    forgotText: {
        fontSize: SIZES.sm,
        fontWeight: "500",
        color: COLORS.textSecondary,
    },
    loginBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 56,
        backgroundColor: COLORS.primary,
        borderRadius: SIZES.radius.md,
        marginTop: 8,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 8,
    },
    loginBtnText: {
        color: COLORS.white,
        fontWeight: "700",
        fontSize: SIZES.base,
    },
    footer: {
        flexDirection: "row",
        justifyContent: "center",
        paddingVertical: 24,
        borderTopWidth: 1,
        borderTopColor: "rgba(55,65,81,0.5)",
    },
    footerText: {
        color: "#9CA3AF",
        fontSize: SIZES.sm,
    },
    signUpLink: {
        color: COLORS.primary,
        fontWeight: "700",
        fontSize: SIZES.sm,
    },
});
