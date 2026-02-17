import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { signUp } from "../../services/auth";
import { createUserDoc } from "../../services/firestore";
import { sanitizeName, sanitizePassword } from "../../utils/sanitize";
import { COLORS, SIZES } from "../../constants/theme";

const NEON_GREEN = "#0df20d";

export default function RegisterScreen() {
    const router = useRouter();
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [agreed, setAgreed] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleNameChange = (text) => setFullName(sanitizeName(text));
    const handlePasswordChange = (text) => setPassword(sanitizePassword(text));
    const handleConfirmPasswordChange = (text) =>
        setConfirmPassword(sanitizePassword(text));

    const handleRegister = async () => {
        if (!fullName || !email || !password || !confirmPassword) {
            Alert.alert("Error", "Please fill in all fields");
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert("Error", "Passwords do not match");
            return;
        }
        if (password.length < 6) {
            Alert.alert("Error", "Password must be at least 6 characters");
            return;
        }

        setLoading(true);
        try {
            const user = await signUp(email, password, fullName);
            await createUserDoc(user.uid, {
                displayName: fullName,
                email,
            });
            router.replace("/(tabs)");
        } catch (error) {
            Alert.alert("Registration Failed", error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {/* Logo */}
                <View style={styles.logoArea}>
                    <View style={styles.logoBox}>
                        <MaterialCommunityIcons
                            name="wallet-outline"
                            size={30}
                            color="#000"
                        />
                    </View>
                </View>

                {/* Title */}
                <View style={styles.titleSection}>
                    <Text style={styles.title}>
                        Create{"\n"}
                        <Text style={styles.titleAccent}>Account</Text>
                    </Text>
                    <Text style={styles.subtitle}>
                        Start tracking your wealth today.
                    </Text>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    {/* Full Name */}
                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Full Name</Text>
                        <View style={styles.inputWrapper}>
                            <MaterialCommunityIcons
                                name="account-outline"
                                size={22}
                                color="#9CA3AF"
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.textInput}
                                placeholder="John Doe"
                                placeholderTextColor="#6B7280"
                                value={fullName}
                                onChangeText={handleNameChange}
                                autoCapitalize="words"
                                autoCorrect={false}
                                textContentType="name"
                            />
                        </View>
                    </View>

                    {/* Email */}
                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Email Address</Text>
                        <View style={styles.inputWrapper}>
                            <MaterialCommunityIcons
                                name="email-outline"
                                size={22}
                                color="#9CA3AF"
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.textInput}
                                placeholder="john@example.com"
                                placeholderTextColor="#6B7280"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                textContentType="emailAddress"
                            />
                        </View>
                    </View>

                    {/* Password */}
                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Password</Text>
                        <View style={styles.inputWrapper}>
                            <MaterialCommunityIcons
                                name="lock-outline"
                                size={22}
                                color="#9CA3AF"
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.textInput}
                                placeholder="••••••••"
                                placeholderTextColor="#6B7280"
                                value={password}
                                onChangeText={handlePasswordChange}
                                secureTextEntry={!showPassword}
                                autoCapitalize="none"
                                autoCorrect={false}
                                textContentType="oneTimeCode"
                            />
                            <TouchableOpacity
                                onPress={() => setShowPassword(!showPassword)}
                            >
                                <MaterialCommunityIcons
                                    name={
                                        showPassword
                                            ? "eye-outline"
                                            : "eye-off-outline"
                                    }
                                    size={20}
                                    color="#6B7280"
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Confirm Password */}
                    <View style={styles.fieldGroup}>
                        <Text style={styles.label}>Confirm Password</Text>
                        <View style={styles.inputWrapper}>
                            <MaterialCommunityIcons
                                name="lock-reset"
                                size={22}
                                color="#9CA3AF"
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.textInput}
                                placeholder="••••••••"
                                placeholderTextColor="#6B7280"
                                value={confirmPassword}
                                onChangeText={handleConfirmPasswordChange}
                                secureTextEntry={!showPassword}
                                autoCapitalize="none"
                                autoCorrect={false}
                                textContentType="oneTimeCode"
                            />
                        </View>
                    </View>

                    {/* Terms */}
                    <TouchableOpacity
                        style={styles.termsRow}
                        onPress={() => setAgreed(!agreed)}
                    >
                        <MaterialCommunityIcons
                            name={
                                agreed
                                    ? "checkbox-marked"
                                    : "checkbox-blank-outline"
                            }
                            size={22}
                            color={agreed ? NEON_GREEN : "#4B5563"}
                        />
                        <Text style={styles.termsText}>
                            I agree to the{" "}
                            <Text style={styles.termsLink}>
                                Terms of Service
                            </Text>{" "}
                            and{" "}
                            <Text style={styles.termsLink}>Privacy Policy</Text>
                            .
                        </Text>
                    </TouchableOpacity>

                    {/* Register Button */}
                    <TouchableOpacity
                        style={styles.registerBtn}
                        onPress={handleRegister}
                        activeOpacity={0.8}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#000" />
                        ) : (
                            <Text style={styles.registerBtnText}>Register</Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Divider */}
                <View style={styles.divider}>
                    <View style={styles.dividerLine} />
                    <Text style={styles.dividerText}>Or continue with</Text>
                    <View style={styles.dividerLine} />
                </View>

                {/* Social Buttons */}
                <View style={styles.socialRow}>
                    <TouchableOpacity style={styles.socialBtn}>
                        <MaterialCommunityIcons
                            name="google"
                            size={20}
                            color={COLORS.white}
                        />
                        <Text style={styles.socialBtnText}>Google</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.socialBtn}>
                        <MaterialCommunityIcons
                            name="apple"
                            size={20}
                            color={COLORS.white}
                        />
                        <Text style={styles.socialBtnText}>Apple</Text>
                    </TouchableOpacity>
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        Already have an account?{" "}
                    </Text>
                    <TouchableOpacity
                        onPress={() => router.push("/(auth)/login")}
                    >
                        <Text style={styles.loginLink}>Log In</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.backgroundDark,
    },
    scrollContent: {
        paddingHorizontal: 24,
        paddingTop: 60,
        paddingBottom: 40,
    },
    logoArea: {
        marginBottom: 32,
        marginTop: 16,
    },
    logoBox: {
        width: 48,
        height: 48,
        borderRadius: SIZES.radius.md,
        backgroundColor: NEON_GREEN,
        alignItems: "center",
        justifyContent: "center",
        shadowColor: NEON_GREEN,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 20,
        elevation: 10,
    },
    titleSection: {
        marginBottom: 32,
    },
    title: {
        fontSize: 34,
        fontWeight: "800",
        color: COLORS.white,
        letterSpacing: -0.5,
        marginBottom: 8,
        lineHeight: 40,
    },
    titleAccent: {
        color: NEON_GREEN,
    },
    subtitle: {
        fontSize: SIZES.base,
        color: "#9CA3AF",
        fontWeight: "400",
    },
    form: {
        gap: 20,
    },
    fieldGroup: {
        gap: 8,
    },
    label: {
        fontSize: SIZES.sm,
        fontWeight: "500",
        color: "#94a3b8",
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
        height: 52,
    },
    inputIcon: {
        marginRight: 12,
    },
    textInput: {
        flex: 1,
        color: COLORS.white,
        fontSize: SIZES.base,
        height: "100%",
    },
    termsRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        marginTop: 8,
        marginLeft: 4,
        gap: 12,
    },
    termsText: {
        flex: 1,
        fontSize: SIZES.sm,
        color: "#9CA3AF",
        lineHeight: 20,
    },
    termsLink: {
        color: NEON_GREEN,
    },
    registerBtn: {
        height: 56,
        backgroundColor: NEON_GREEN,
        borderRadius: SIZES.radius.md,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 8,
        shadowColor: NEON_GREEN,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 8,
    },
    registerBtnText: {
        color: "#000",
        fontWeight: "700",
        fontSize: SIZES.lg,
    },
    divider: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 32,
        marginBottom: 24,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: "#374151",
    },
    dividerText: {
        paddingHorizontal: 16,
        fontSize: SIZES.sm,
        color: "#6B7280",
    },
    socialRow: {
        flexDirection: "row",
        gap: 16,
        marginBottom: 24,
    },
    socialBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        paddingVertical: 12,
        borderRadius: SIZES.radius.md,
        backgroundColor: "#1c1c1c",
        borderWidth: 1,
        borderColor: "#374151",
    },
    socialBtnText: {
        color: COLORS.white,
        fontWeight: "500",
        fontSize: SIZES.sm,
    },
    footer: {
        flexDirection: "row",
        justifyContent: "center",
        marginTop: 24,
        paddingBottom: 8,
    },
    footerText: {
        color: "#9CA3AF",
        fontSize: SIZES.sm,
    },
    loginLink: {
        color: NEON_GREEN,
        fontWeight: "600",
        fontSize: SIZES.sm,
    },
});
