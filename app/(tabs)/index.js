import React, { useState, useCallback } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    RefreshControl,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
import { getUserDoc, getTransactions } from "../../services/firestore";
import TransactionItem from "../../components/TransactionItem";
import { COLORS, SIZES } from "../../constants/theme";

export default function DashboardScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const [userData, setUserData] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    const loadData = async () => {
        if (!user) return;
        try {
            const [userDoc, txList] = await Promise.all([
                getUserDoc(user.uid),
                getTransactions(user.uid),
            ]);
            setUserData(userDoc);
            setTransactions(txList);
        } catch (error) {
            console.log("Error loading data:", error);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [user]),
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    };

    const displayName = userData?.display_name || user?.displayName || "User";
    const initials = displayName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    const balance = userData?.current_balance ?? 0;
    const currencySymbol = userData?.currency_symbol || "₪";

    const handleAddExpense = () => {
        router.push({
            pathname: "/add-transaction",
            params: { type: "EXPENSE" },
        });
    };

    const handleAddIncome = () => {
        router.push({
            pathname: "/add-transaction",
            params: { type: "INCOME" },
        });
    };

    return (
        <SafeAreaView style={styles.container} edges={["top"]}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity
                        onPress={() => router.push("/(tabs)/settings")}
                    >
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>{initials}</Text>
                            <View style={styles.onlineDot} />
                        </View>
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.welcomeLabel}>Welcome back,</Text>
                        <Text style={styles.userName}>{displayName}</Text>
                    </View>
                </View>
            </View>

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={COLORS.primary}
                    />
                }
            >
                {/* Balance Section */}
                <View style={styles.balanceSection}>
                    <View style={styles.balanceGlow} />
                    <Text style={styles.balanceLabel}>TOTAL BALANCE</Text>
                    <Text style={styles.balanceAmount}>
                        {currencySymbol}
                        {balance.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                        })}
                    </Text>
                </View>

                {/* Quick Actions */}
                <View style={styles.quickActions}>
                    <TouchableOpacity
                        style={styles.actionCard}
                        onPress={handleAddExpense}
                        activeOpacity={0.7}
                    >
                        <View style={styles.actionBorderOrange} />
                        <View style={styles.actionIconCircleOrange}>
                            <MaterialCommunityIcons
                                name="arrow-up"
                                size={24}
                                color={COLORS.white}
                            />
                        </View>
                        <Text style={styles.actionLabel}>Spend Money</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.actionCard}
                        onPress={handleAddIncome}
                        activeOpacity={0.7}
                    >
                        <View style={styles.actionBorderGreen} />
                        <View style={styles.actionIconCircleGreen}>
                            <MaterialCommunityIcons
                                name="arrow-down"
                                size={24}
                                color={COLORS.white}
                            />
                        </View>
                        <Text style={styles.actionLabel}>Add Money</Text>
                    </TouchableOpacity>
                </View>

                {/* Recent Activity */}
                <View style={styles.activitySection}>
                    <View style={styles.activityHeader}>
                        <Text style={styles.activityTitle}>
                            Recent Activity
                        </Text>
                        <TouchableOpacity>
                            <Text style={styles.viewAll}>View All</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.transactionList}>
                        {transactions.length === 0 ? (
                            <View style={styles.emptyState}>
                                <MaterialCommunityIcons
                                    name="wallet-outline"
                                    size={48}
                                    color="#374151"
                                />
                                <Text style={styles.emptyText}>
                                    No transactions yet
                                </Text>
                                <Text style={styles.emptySubtext}>
                                    Tap the buttons above to add one
                                </Text>
                            </View>
                        ) : (
                            transactions
                                .slice(0, 10)
                                .map((tx) => (
                                    <TransactionItem
                                        key={tx.id}
                                        transaction={tx}
                                        currencySymbol={currencySymbol}
                                    />
                                ))
                        )}
                    </View>
                </View>
            </ScrollView>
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
        paddingHorizontal: 24,
        paddingTop: 8,
        paddingBottom: 16,
    },
    headerLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#374151",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: "rgba(37,106,244,0.5)",
    },
    avatarText: {
        color: COLORS.white,
        fontWeight: "700",
        fontSize: SIZES.sm,
    },
    onlineDot: {
        position: "absolute",
        bottom: 0,
        right: 0,
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: COLORS.neonGreen,
        borderWidth: 2,
        borderColor: COLORS.backgroundDark,
    },
    welcomeLabel: {
        fontSize: SIZES.xs,
        color: "#94a3b8",
        fontWeight: "500",
    },
    userName: {
        fontSize: SIZES.sm,
        color: COLORS.white,
        fontWeight: "700",
        letterSpacing: 0.5,
    },
    scrollView: {
        flex: 1,
    },
    balanceSection: {
        paddingHorizontal: 24,
        paddingVertical: 32,
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
    },
    balanceGlow: {
        position: "absolute",
        top: "50%",
        left: "50%",
        width: 256,
        height: 256,
        backgroundColor: "rgba(37,106,244,0.2)",
        borderRadius: 128,
        transform: [{ translateX: -128 }, { translateY: -128 }],
    },
    balanceLabel: {
        color: "#94a3b8",
        fontSize: SIZES.sm,
        fontWeight: "500",
        letterSpacing: 2,
        marginBottom: 8,
        textTransform: "uppercase",
    },
    balanceAmount: {
        fontSize: 48,
        fontWeight: "800",
        color: COLORS.white,
        letterSpacing: -1,
        textShadowColor: "rgba(37,106,244,0.6)",
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 20,
    },
    quickActions: {
        flexDirection: "row",
        paddingHorizontal: 24,
        gap: 16,
        marginBottom: 32,
    },
    actionCard: {
        flex: 1,
        backgroundColor: COLORS.glassBg,
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
        borderRadius: SIZES.radius.lg,
        paddingVertical: 20,
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        overflow: "hidden",
        position: "relative",
    },
    actionBorderOrange: {
        position: "absolute",
        left: 0,
        top: 0,
        bottom: 0,
        width: 4,
        backgroundColor: COLORS.neonOrange,
        borderTopLeftRadius: SIZES.radius.lg,
        borderBottomLeftRadius: SIZES.radius.lg,
    },
    actionBorderGreen: {
        position: "absolute",
        left: 0,
        top: 0,
        bottom: 0,
        width: 4,
        backgroundColor: COLORS.neonGreen,
        borderTopLeftRadius: SIZES.radius.lg,
        borderBottomLeftRadius: SIZES.radius.lg,
    },
    actionIconCircleOrange: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "rgba(255,107,0,0.2)",
        alignItems: "center",
        justifyContent: "center",
    },
    actionIconCircleGreen: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "rgba(0,230,118,0.2)",
        alignItems: "center",
        justifyContent: "center",
    },
    actionLabel: {
        fontSize: SIZES.sm,
        fontWeight: "700",
        color: "#e2e8f0",
    },
    activitySection: {
        paddingHorizontal: 24,
        paddingBottom: 32,
    },
    activityHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16,
    },
    activityTitle: {
        fontSize: SIZES.lg,
        fontWeight: "700",
        color: COLORS.white,
        letterSpacing: -0.3,
    },
    viewAll: {
        fontSize: SIZES.xs,
        fontWeight: "600",
        color: COLORS.primary,
    },
    transactionList: {
        gap: 12,
    },
    emptyState: {
        alignItems: "center",
        paddingVertical: 48,
        gap: 12,
    },
    emptyText: {
        color: "#6B7280",
        fontSize: SIZES.base,
        fontWeight: "600",
    },
    emptySubtext: {
        color: "#4B5563",
        fontSize: SIZES.sm,
    },
});
