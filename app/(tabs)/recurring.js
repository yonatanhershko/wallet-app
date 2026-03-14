import React, { useState, useCallback } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
import {
    getRecurringRules,
    deleteRecurringRule,
    updateRecurringRule,
    getUserDoc,
} from "../../services/firestore";
import RecurringRuleItem from "../../components/RecurringRuleItem";
import GlassCard from "../../components/GlassCard";
import { COLORS, SIZES } from "../../constants/theme";

export default function RecurringScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const [rules, setRules] = useState([]);
    const [filter, setFilter] = useState("EXPENSE");
    const [userData, setUserData] = useState(null);

    const loadData = async () => {
        if (!user) return;
        try {
            const [rulesList, userDoc] = await Promise.all([
                getRecurringRules(user.uid),
                getUserDoc(user.uid),
            ]);
            setRules(rulesList);
            setUserData(userDoc);
        } catch (error) {
            console.log("Error loading recurring rules:", error);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [user]),
    );

    const filteredRules = rules.filter((r) => r.type === filter);
    const totalMonthly = filteredRules
        .filter((r) => r.is_active !== false)
        .reduce((sum, r) => sum + (r.amount || 0), 0);
    const currencySymbol = userData?.currency_symbol || "₪";

    const handleDelete = (ruleId) => {
        Alert.alert(
            "Delete Rule",
            "Are you sure you want to delete this recurring rule?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        await deleteRecurringRule(user.uid, ruleId);
                        loadData();
                    },
                },
            ],
        );
    };

    const handleToggle = async (rule) => {
        await updateRecurringRule(user.uid, rule.id, {
            is_active: !rule.is_active,
        });
        loadData();
    };

    return (
        <SafeAreaView style={styles.container} edges={["top"]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() => router.back()}
                >
                    <MaterialCommunityIcons
                        name="arrow-left"
                        size={28}
                        color={COLORS.white}
                    />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Recurring Manager</Text>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                style={styles.scroll}
            >
                {/* Summary Card */}
                <View style={styles.summaryWrapper}>
                    <GlassCard style={styles.summaryCard}>
                        <View style={styles.summaryGlow} />
                        <View style={styles.summaryContent}>
                            <Text style={styles.summaryLabel}>
                                TOTAL MONTHLY
                            </Text>
                            <Text style={styles.summaryAmount}>
                                {currencySymbol}
                                {totalMonthly.toFixed(2)}
                            </Text>
                        </View>
                    </GlassCard>
                </View>

                {/* Filter Toggle */}
                <View style={styles.filterWrapper}>
                    <View style={styles.filterContainer}>
                        <TouchableOpacity
                            style={[
                                styles.filterBtn,
                                filter === "EXPENSE" && styles.filterBtnActive,
                            ]}
                            onPress={() => setFilter("EXPENSE")}
                        >
                            <Text
                                style={[
                                    styles.filterText,
                                    filter === "EXPENSE" &&
                                        styles.filterTextActive,
                                ]}
                            >
                                Expenses
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[
                                styles.filterBtn,
                                filter === "INCOME" && styles.filterBtnActive,
                            ]}
                            onPress={() => setFilter("INCOME")}
                        >
                            <Text
                                style={[
                                    styles.filterText,
                                    filter === "INCOME" &&
                                        styles.filterTextActive,
                                ]}
                            >
                                Income
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Section Label */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>
                        {filter === "EXPENSE"
                            ? "Active Subscriptions"
                            : "Income Sources"}
                    </Text>
                    <Text style={styles.sectionCount}>
                        {filteredRules.length} items
                    </Text>
                </View>

                {/* Rules List */}
                <View style={styles.list}>
                    {filteredRules.length === 0 ? (
                        <View style={styles.emptyState}>
                            <MaterialCommunityIcons
                                name="autorenew"
                                size={48}
                                color="#374151"
                            />
                            <Text style={styles.emptyText}>
                                No recurring rules yet
                            </Text>
                        </View>
                    ) : (
                        filteredRules.map((rule) => (
                            <RecurringRuleItem
                                key={rule.id}
                                rule={rule}
                                currencySymbol={currencySymbol}
                                onDelete={() => handleDelete(rule.id)}
                                onToggle={() => handleToggle(rule)}
                                onEdit={() => {}}
                            />
                        ))
                    )}
                </View>
            </ScrollView>

            {/* FAB */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() =>
                    router.push({
                        pathname: "/add-transaction",
                        params: { type: filter, mode: "recurring" },
                    })
                }
                activeOpacity={0.8}
            >
                <MaterialCommunityIcons
                    name="plus"
                    size={30}
                    color={COLORS.white}
                />
            </TouchableOpacity>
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
        justifyContent: "center",
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: "rgba(255,255,255,0.08)",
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
        letterSpacing: -0.3,
    },
    scroll: {
        flex: 1,
    },
    summaryWrapper: {
        paddingHorizontal: 16,
        paddingVertical: 24,
    },
    summaryCard: {
        borderRadius: SIZES.radius.lg,
        padding: 24,
        position: "relative",
        overflow: "hidden",
    },
    summaryGlow: {
        position: "absolute",
        top: -40,
        right: -40,
        width: 128,
        height: 128,
        backgroundColor: COLORS.primaryGlow,
        borderRadius: 64,
    },
    summaryContent: {
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
    },
    summaryLabel: {
        color: "#94a3b8",
        fontSize: SIZES.sm,
        fontWeight: "500",
        letterSpacing: 2,
        textTransform: "uppercase",
    },
    summaryAmount: {
        fontSize: 36,
        fontWeight: "700",
        color: COLORS.white,
        letterSpacing: -1,
        textShadowColor: "rgba(37,106,244,0.5)",
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 10,
    },
    filterWrapper: {
        paddingHorizontal: 16,
        marginBottom: 24,
    },
    filterContainer: {
        flexDirection: "row",
        backgroundColor: COLORS.backgroundDark,
        borderRadius: SIZES.radius.md,
        padding: 4,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.05)",
    },
    filterBtn: {
        flex: 1,
        paddingVertical: 8,
        borderRadius: SIZES.radius.sm,
        alignItems: "center",
    },
    filterBtnActive: {
        backgroundColor: COLORS.primary,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
        elevation: 5,
    },
    filterText: {
        fontSize: SIZES.sm,
        fontWeight: "500",
        color: "#94a3b8",
    },
    filterTextActive: {
        color: COLORS.white,
        fontWeight: "600",
    },
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 24,
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: SIZES.sm,
        fontWeight: "600",
        color: "#94a3b8",
        textTransform: "uppercase",
        letterSpacing: 1,
    },
    sectionCount: {
        fontSize: SIZES.xs,
        color: "#6B7280",
    },
    list: {
        paddingHorizontal: 16,
        gap: 12,
        paddingBottom: 100,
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
    fab: {
        position: "absolute",
        bottom: 100,
        right: 24,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: COLORS.primary,
        alignItems: "center",
        justifyContent: "center",
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
        elevation: 8,
    },
});
