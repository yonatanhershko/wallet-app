import React, { useState, useCallback } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
import { signOut, deleteUserAccount } from "../../services/auth";
import { getUserDoc, updateUserDoc } from "../../services/firestore";
import ConfirmModal from "../../components/ConfirmModal";
import GlassCard from "../../components/GlassCard";
import { COLORS, SIZES } from "../../constants/theme";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "../../firebaseConfig";

export default function SettingsScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const [userData, setUserData] = useState(null);
    const [displayName, setDisplayName] = useState("");
    const [showResetModal, setShowResetModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [user]),
    );

    const loadData = async () => {
        if (!user) return;
        try {
            const userDoc = await getUserDoc(user.uid);
            setUserData(userDoc);
            setDisplayName(userDoc?.display_name || user.displayName || "");
        } catch (error) {
            console.log("Error loading settings:", error);
        }
    };

    const handleSaveName = async () => {
        if (!user || !displayName.trim()) return;
        try {
            await updateUserDoc(user.uid, { display_name: displayName.trim() });
            Alert.alert("Saved", "Display name updated!");
        } catch (error) {
            Alert.alert("Error", error.message);
        }
    };

    const handleResetData = async () => {
        setShowResetModal(false);
        try {
            // Delete all transactions
            const txRef = collection(db, "users", user.uid, "transactions");
            const txSnap = await getDocs(txRef);
            for (const d of txSnap.docs) {
                await deleteDoc(
                    doc(db, "users", user.uid, "transactions", d.id),
                );
            }
            // Delete all recurring rules
            const rrRef = collection(db, "users", user.uid, "recurring_rules");
            const rrSnap = await getDocs(rrRef);
            for (const d of rrSnap.docs) {
                await deleteDoc(
                    doc(db, "users", user.uid, "recurring_rules", d.id),
                );
            }
            // Reset balance
            await updateUserDoc(user.uid, { current_balance: 0 });
            Alert.alert("Done", "All data has been reset.");
            loadData();
        } catch (error) {
            Alert.alert("Error", error.message);
        }
    };

    const handleDeleteAccount = async () => {
        setShowDeleteModal(false);
        try {
            // Delete all transactions
            const txRef = collection(db, "users", user.uid, "transactions");
            const txSnap = await getDocs(txRef);
            for (const d of txSnap.docs) {
                await deleteDoc(
                    doc(db, "users", user.uid, "transactions", d.id),
                );
            }
            // Delete all recurring rules
            const rrRef = collection(db, "users", user.uid, "recurring_rules");
            const rrSnap = await getDocs(rrRef);
            for (const d of rrSnap.docs) {
                await deleteDoc(
                    doc(db, "users", user.uid, "recurring_rules", d.id),
                );
            }
            // Delete user document
            await deleteDoc(doc(db, "users", user.uid));
            // Delete Firebase Auth user
            await deleteUserAccount();
            router.replace("/(auth)/login");
        } catch (error) {
            Alert.alert("Error", error.message);
        }
    };

    const handleLogout = async () => {
        Alert.alert("Logout", "Are you sure you want to log out?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Logout",
                style: "destructive",
                onPress: async () => {
                    await signOut();
                    router.replace("/(auth)/login");
                },
            },
        ]);
    };

    const initials =
        displayName
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2) || "U";

    const currencySymbol = userData?.currency_symbol || "₪";

    return (
        <SafeAreaView style={styles.container} edges={["top"]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() => router.back()}
                >
                    <MaterialCommunityIcons
                        name="chevron-left"
                        size={28}
                        color="#94a3b8"
                    />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Settings</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Background glow */}
                <View style={styles.bgGlow} />

                {/* Profile Section */}
                <View style={styles.profileSection}>
                    <View style={styles.avatarOuterRing}>
                        <View style={styles.avatarInner}>
                            <Text style={styles.avatarText}>{initials}</Text>
                        </View>
                    </View>

                    {/* Display Name Input */}
                    <View style={styles.nameInputCard}>
                        <View style={styles.nameInputInner}>
                            <Text style={styles.nameLabel}>DISPLAY NAME</Text>
                            <View style={styles.nameRow}>
                                <TextInput
                                    style={styles.nameInput}
                                    value={displayName}
                                    onChangeText={setDisplayName}
                                    placeholder="Your Name"
                                    placeholderTextColor="#4B5563"
                                    onBlur={handleSaveName}
                                />
                                <MaterialCommunityIcons
                                    name="pencil-outline"
                                    size={20}
                                    color="#6B7280"
                                />
                            </View>
                        </View>
                    </View>
                </View>

                {/* Preferences */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>PREFERENCES</Text>
                    <View style={styles.prefsCard}>
                        <TouchableOpacity style={styles.prefRow}>
                            <View style={styles.prefLeft}>
                                <View style={styles.prefIcon}>
                                    <MaterialCommunityIcons
                                        name="cash-multiple"
                                        size={22}
                                        color={COLORS.white}
                                    />
                                </View>
                                <Text style={styles.prefLabel}>Currency</Text>
                            </View>
                            <View style={styles.prefRight}>
                                <Text style={styles.prefValue}>
                                    ILS ({currencySymbol})
                                </Text>
                                <MaterialCommunityIcons
                                    name="chevron-right"
                                    size={18}
                                    color="#6B7280"
                                />
                            </View>
                        </TouchableOpacity>
                        <View style={styles.prefDivider} />
                        <TouchableOpacity style={styles.prefRow}>
                            <View style={styles.prefLeft}>
                                <View style={styles.prefIcon}>
                                    <MaterialCommunityIcons
                                        name="palette-outline"
                                        size={22}
                                        color={COLORS.white}
                                    />
                                </View>
                                <Text style={styles.prefLabel}>Theme</Text>
                            </View>
                            <View style={styles.prefRight}>
                                <Text style={styles.prefValue}>Neon Dark</Text>
                                <MaterialCommunityIcons
                                    name="chevron-right"
                                    size={18}
                                    color="#6B7280"
                                />
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Danger Zone */}
                <View style={styles.section}>
                    <View style={styles.dangerHeader}>
                        <MaterialCommunityIcons
                            name="alert-outline"
                            size={20}
                            color={COLORS.danger}
                        />
                        <Text style={styles.dangerTitle}>DANGER ZONE</Text>
                    </View>
                    <View style={styles.dangerCard}>
                        <Text style={styles.dangerInfo}>
                            These actions are irreversible. Please proceed with
                            caution.
                        </Text>
                        <TouchableOpacity
                            style={styles.resetBtn}
                            onPress={() => setShowResetModal(true)}
                            activeOpacity={0.7}
                        >
                            <View>
                                <Text style={styles.resetBtnLabel}>
                                    Reset Wallet Data
                                </Text>
                                <Text style={styles.resetBtnSub}>
                                    Clears transaction history
                                </Text>
                            </View>
                            <MaterialCommunityIcons
                                name="restart"
                                size={24}
                                color="rgba(239,68,68,0.6)"
                            />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.resetBtn}
                            onPress={() => setShowDeleteModal(true)}
                            activeOpacity={0.7}
                        >
                            <View>
                                <Text style={styles.resetBtnLabel}>
                                    Delete Account
                                </Text>
                                <Text style={styles.resetBtnSub}>
                                    Permanently removes your account
                                </Text>
                            </View>
                            <MaterialCommunityIcons
                                name="account-remove"
                                size={24}
                                color="rgba(239,68,68,0.6)"
                            />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.logoutBtn}
                            onPress={handleLogout}
                            activeOpacity={0.7}
                        >
                            <MaterialCommunityIcons
                                name="logout"
                                size={20}
                                color={COLORS.danger}
                            />
                            <Text style={styles.logoutBtnText}>LOGOUT</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={{ height: 48 }} />
            </ScrollView>

            <ConfirmModal
                visible={showResetModal}
                onCancel={() => setShowResetModal(false)}
                onConfirm={handleResetData}
                title="Reset All Data?"
                message="Are you sure you want to reset all data? This action cannot be undone. All your transaction history and budgets will be permanently deleted."
            />

            <ConfirmModal
                visible={showDeleteModal}
                onCancel={() => setShowDeleteModal(false)}
                onConfirm={handleDeleteAccount}
                title="Delete Account?"
                message="Are you sure you want to permanently delete your account? All your data, transaction history, and recurring rules will be lost forever. This cannot be undone."
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.backgroundDark,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: "rgba(255,255,255,0.05)",
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: {
        fontSize: SIZES.lg,
        fontWeight: "700",
        color: COLORS.white,
        letterSpacing: 0.5,
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 24,
        position: "relative",
    },
    bgGlow: {
        position: "absolute",
        top: 0,
        left: "50%",
        width: "100%",
        height: 256,
        backgroundColor: "rgba(37,106,244,0.2)",
        borderRadius: 999,
        transform: [{ translateX: -200 }],
    },
    profileSection: {
        alignItems: "center",
        gap: 24,
        marginBottom: 32,
    },
    avatarOuterRing: {
        width: 128,
        height: 128,
        borderRadius: 64,
        padding: 3,
        borderWidth: 3,
        borderColor: COLORS.primary,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 10,
        position: "relative",
    },
    avatarInner: {
        flex: 1,
        borderRadius: 60,
        backgroundColor: "#1e293b",
        alignItems: "center",
        justifyContent: "center",
    },
    avatarText: {
        fontSize: 36,
        fontWeight: "700",
        color: COLORS.white,
        letterSpacing: 4,
    },
    nameInputCard: {
        width: "100%",
        maxWidth: 320,
        backgroundColor: "rgba(30,41,59,0.4)",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.08)",
        borderRadius: SIZES.radius.md,
        overflow: "hidden",
    },
    nameInputInner: {
        padding: 12,
        paddingHorizontal: 16,
    },
    nameLabel: {
        fontSize: SIZES.xs,
        color: "#94a3b8",
        fontWeight: "500",
        letterSpacing: 1,
        marginBottom: 4,
    },
    nameRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    nameInput: {
        flex: 1,
        color: COLORS.white,
        fontSize: SIZES.lg,
        fontWeight: "600",
        padding: 0,
    },
    section: {
        marginBottom: 32,
        gap: 12,
    },
    sectionTitle: {
        fontSize: SIZES.sm,
        fontWeight: "600",
        color: "#94a3b8",
        letterSpacing: 1.5,
        paddingLeft: 8,
    },
    prefsCard: {
        backgroundColor: "rgba(30,41,59,0.4)",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.08)",
        borderRadius: SIZES.radius.md,
        overflow: "hidden",
    },
    prefRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 16,
    },
    prefLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    prefIcon: {
        width: 32,
        height: 32,
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center",
    },
    prefLabel: {
        fontWeight: "500",
        color: COLORS.white,
        fontSize: SIZES.md,
    },
    prefRight: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    prefValue: {
        fontSize: SIZES.sm,
        color: "#94a3b8",
    },
    prefDivider: {
        height: 1,
        backgroundColor: "rgba(255,255,255,0.05)",
    },
    dangerHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingLeft: 8,
    },
    dangerTitle: {
        fontSize: SIZES.sm,
        fontWeight: "700",
        color: COLORS.danger,
        letterSpacing: 1.5,
    },
    dangerCard: {
        borderWidth: 1,
        borderColor: "rgba(255,59,48,0.3)",
        backgroundColor: "rgba(255,59,48,0.05)",
        borderRadius: SIZES.radius.md,
        padding: 20,
        gap: 16,
    },
    dangerInfo: {
        fontSize: SIZES.xs,
        color: "#94a3b8",
        lineHeight: 18,
    },
    resetBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: SIZES.radius.sm,
        borderWidth: 1,
        borderColor: "rgba(239,68,68,0.4)",
    },
    resetBtnLabel: {
        fontSize: SIZES.sm,
        fontWeight: "600",
        color: COLORS.white,
    },
    resetBtnSub: {
        fontSize: 10,
        color: "#6B7280",
        marginTop: 2,
    },
    logoutBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        paddingVertical: 14,
        borderRadius: SIZES.radius.sm,
        backgroundColor: "rgba(239,68,68,0.1)",
        borderWidth: 1,
        borderColor: COLORS.danger,
    },
    logoutBtnText: {
        fontSize: SIZES.sm,
        fontWeight: "700",
        color: COLORS.danger,
        letterSpacing: 1,
    },
});
