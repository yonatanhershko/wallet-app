import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../contexts/AuthContext";
import {
    addTransaction,
    addRecurringRule,
    getUserDoc,
    updateUserDoc,
} from "../services/firestore";
import { Timestamp } from "firebase/firestore";
import NumPad from "../components/NumPad";
import CategoryStrip from "../components/CategoryStrip";
import { COLORS, SIZES } from "../constants/theme";
import { CATEGORIES } from "../constants/categories";
import { sanitizeName } from "../utils/sanitize";

export default function AddTransactionScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { user } = useAuth();

    const [transactionType, setTransactionType] = useState(
        params.type || "EXPENSE",
    );
    const [mode, setMode] = useState(
        params.mode === "recurring" ? "recurring" : "regular",
    );
    const [amount, setAmount] = useState("0");
    const [category, setCategory] = useState("Food");
    const [note, setNote] = useState("");
    const [dayOfMonth, setDayOfMonth] = useState(new Date().getDate());
    const [loading, setLoading] = useState(false);
    const [userData, setUserData] = useState(null);

    useEffect(() => {
        if (user) {
            getUserDoc(user.uid).then(setUserData);
        }
    }, [user]);

    const currencySymbol = userData?.currency_symbol || "₪";

    const handleNumPadPress = (key) => {
        setAmount((prev) => {
            if (prev === "0" && key !== ".") return key;
            if (key === "." && prev.includes(".")) return prev;
            if (prev.includes(".") && prev.split(".")[1].length >= 2)
                return prev;
            return prev + key;
        });
    };

    const handleBackspace = () => {
        setAmount((prev) => {
            if (prev.length <= 1) return "0";
            return prev.slice(0, -1);
        });
    };

    const handleReset = () => {
        setAmount("0");
        setCategory("Food");
        setNote("");
        setDayOfMonth(new Date().getDate());
    };

    const handleConfirm = async () => {
        const numAmount = parseFloat(amount);
        if (!numAmount || numAmount <= 0) {
            Alert.alert("Error", "Please enter a valid amount");
            return;
        }
        if (!category) {
            Alert.alert("Error", "Please select a category");
            return;
        }

        setLoading(true);
        try {
            if (mode === "recurring") {
                // Add recurring rule
                await addRecurringRule(user.uid, {
                    type: transactionType,
                    amount: numAmount,
                    category,
                    frequency: "MONTHLY",
                    day_of_month: dayOfMonth,
                    next_trigger_date: Timestamp.now(),
                    is_active: true,
                });
                Alert.alert("Success", "Recurring rule created!");
            } else {
                // Add transaction
                await addTransaction(user.uid, {
                    amount: numAmount,
                    type: transactionType,
                    category,
                    date: Timestamp.now(),
                    note: note || "",
                    is_recurring_execution: false,
                });

                // Update balance
                const currentBalance = userData?.current_balance || 0;
                const newBalance =
                    transactionType === "INCOME"
                        ? currentBalance + numAmount
                        : currentBalance - numAmount;
                await updateUserDoc(user.uid, { current_balance: newBalance });

                Alert.alert("Success", "Transaction recorded!");
            }
            router.back();
        } catch (error) {
            Alert.alert("Error", error.message);
        } finally {
            setLoading(false);
        }
    };

    const today = new Date();
    const dateStr = today.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });

    return (
        <View style={styles.container}>
            {/* Background blurs */}
            <View style={styles.bgBlur1} />
            <View style={styles.bgBlur2} />

            {/* Glass Bottom Sheet */}
            <View style={styles.bottomSheet}>
                {/* Handle */}
                <View style={styles.handleRow}>
                    <View style={styles.handle} />
                </View>

                {/* Header */}
                <View style={styles.headerRow}>
                    <TouchableOpacity
                        style={styles.closeBtn}
                        onPress={() => router.back()}
                    >
                        <MaterialCommunityIcons
                            name="close"
                            size={28}
                            color="rgba(255,255,255,0.6)"
                        />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>NEW TRANSACTION</Text>
                    <TouchableOpacity onPress={handleReset}>
                        <Text style={styles.resetText}>Reset</Text>
                    </TouchableOpacity>
                </View>

                {/* Type Toggle */}
                <View style={styles.toggleContainer}>
                    <View style={styles.toggleBg}>
                        <View
                            style={[
                                styles.toggleIndicator,
                                mode === "recurring" &&
                                    styles.toggleIndicatorRight,
                            ]}
                        />
                        <TouchableOpacity
                            style={styles.toggleBtn}
                            onPress={() => setMode("regular")}
                        >
                            <Text
                                style={[
                                    styles.toggleText,
                                    mode === "regular" &&
                                        styles.toggleTextActive,
                                ]}
                            >
                                Regular
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.toggleBtn}
                            onPress={() => setMode("recurring")}
                        >
                            <Text
                                style={[
                                    styles.toggleText,
                                    mode === "recurring" &&
                                        styles.toggleTextActive,
                                ]}
                            >
                                Monthly
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Amount Display */}
                <View style={styles.amountSection}>
                    <Text style={styles.amountLabel}>
                        {mode === "recurring" ? "Monthly Amount" : "Amount"}
                    </Text>
                    <View style={styles.amountRow}>
                        <Text style={styles.currencySymbol}>
                            {currencySymbol}
                        </Text>
                        <Text style={styles.amountValue}>
                            {parseFloat(amount).toFixed(2)}
                        </Text>
                    </View>
                </View>

                {/* Scrollable Content */}
                <ScrollView
                    style={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Category */}
                    <View style={styles.sectionRow}>
                        <Text style={styles.sectionLabel}>CATEGORY</Text>
                        <TouchableOpacity
                            onPress={() =>
                                router.push({
                                    pathname: "/category-select",
                                    params: { selected: category },
                                })
                            }
                        >
                            <Text style={styles.viewAllLink}>View All</Text>
                        </TouchableOpacity>
                    </View>
                    <CategoryStrip
                        selected={category}
                        onSelect={setCategory}
                        categories={CATEGORIES.slice(0, 5)}
                    />

                    {/* Transaction Type Toggle (Expense/Income) */}
                    <View style={styles.typeToggleWrapper}>
                        <Text style={styles.sectionLabel}>TYPE</Text>
                        <View style={styles.typeToggle}>
                            <TouchableOpacity
                                style={[
                                    styles.typeBtn,
                                    transactionType === "EXPENSE" &&
                                        styles.typeBtnExpense,
                                ]}
                                onPress={() => setTransactionType("EXPENSE")}
                            >
                                <Text
                                    style={[
                                        styles.typeText,
                                        transactionType === "EXPENSE" &&
                                            styles.typeTextActive,
                                    ]}
                                >
                                    Expense
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    styles.typeBtn,
                                    transactionType === "INCOME" &&
                                        styles.typeBtnIncome,
                                ]}
                                onPress={() => setTransactionType("INCOME")}
                            >
                                <Text
                                    style={[
                                        styles.typeText,
                                        transactionType === "INCOME" &&
                                            styles.typeTextActive,
                                    ]}
                                >
                                    Income
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {mode === "recurring" ? (
                        /* Day of Month Picker */
                        <View style={styles.dateSection}>
                            <Text style={styles.sectionLabel}>
                                DAY OF MONTH
                            </Text>
                            <TouchableOpacity style={styles.dateCard}>
                                <View style={styles.dateContent}>
                                    <View style={styles.dateIconBox}>
                                        <MaterialCommunityIcons
                                            name="calendar-month"
                                            size={22}
                                            color={COLORS.primary}
                                        />
                                    </View>
                                    <View>
                                        <Text style={styles.dateMain}>
                                            Every {dayOfMonth}th
                                        </Text>
                                        <Text style={styles.dateBadge}>
                                            Monthly
                                        </Text>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        /* Regular Date Picker */
                        <View style={styles.dateSection}>
                            <Text style={styles.sectionLabel}>DATE</Text>
                            <View style={styles.dateRow}>
                                <TouchableOpacity style={styles.dateCard}>
                                    <View style={styles.dateContent}>
                                        <View style={styles.dateIconBox}>
                                            <MaterialCommunityIcons
                                                name="calendar-today"
                                                size={20}
                                                color={COLORS.primary}
                                            />
                                        </View>
                                        <View>
                                            <Text style={styles.dateMain}>
                                                Today
                                            </Text>
                                            <Text style={styles.dateSub}>
                                                {dateStr}
                                            </Text>
                                        </View>
                                    </View>
                                    <MaterialCommunityIcons
                                        name="chevron-right"
                                        size={20}
                                        color="rgba(255,255,255,0.4)"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}

                    {/* Note */}
                    <View style={styles.noteSection}>
                        <Text style={styles.sectionLabel}>
                            NOTE{" "}
                            <Text style={styles.optionalText}>(optional)</Text>
                        </Text>
                        <View style={styles.noteInput}>
                            <MaterialCommunityIcons
                                name="note-edit-outline"
                                size={20}
                                color="rgba(255,255,255,0.4)"
                            />
                            <TextInput
                                style={styles.noteTextInput}
                                placeholder="Add details..."
                                placeholderTextColor="rgba(255,255,255,0.2)"
                                value={note}
                                onChangeText={(text) =>
                                    setNote(sanitizeName(text))
                                }
                            />
                        </View>
                    </View>

                    {/* NumPad */}
                    <View style={styles.numpadSection}>
                        <NumPad
                            onPress={handleNumPadPress}
                            onBackspace={handleBackspace}
                        />
                    </View>

                    <View style={{ height: 100 }} />
                </ScrollView>

                {/* Sticky Confirm Button */}
                <View style={styles.confirmBar}>
                    <TouchableOpacity
                        style={styles.confirmBtn}
                        onPress={handleConfirm}
                        disabled={loading}
                        activeOpacity={0.8}
                    >
                        {loading ? (
                            <ActivityIndicator color={COLORS.white} />
                        ) : (
                            <>
                                <Text style={styles.confirmText}>
                                    {mode === "recurring"
                                        ? "Confirm Recurring"
                                        : "Confirm Transaction"}
                                </Text>
                                <MaterialCommunityIcons
                                    name={
                                        mode === "recurring"
                                            ? "check-circle"
                                            : "check"
                                    }
                                    size={24}
                                    color={COLORS.white}
                                />
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "rgba(5,8,15,1)",
        justifyContent: "flex-end",
    },
    bgBlur1: {
        position: "absolute",
        top: "-10%",
        left: "-10%",
        width: 500,
        height: 500,
        backgroundColor: "rgba(37,106,244,0.1)",
        borderRadius: 999,
    },
    bgBlur2: {
        position: "absolute",
        bottom: "-10%",
        right: "-10%",
        width: 400,
        height: 400,
        backgroundColor: "rgba(147,51,234,0.1)",
        borderRadius: 999,
    },
    bottomSheet: {
        flex: 1,
        backgroundColor: "rgba(16,22,35,0.75)",
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        borderTopWidth: 1,
        borderTopColor: "rgba(255,255,255,0.1)",
    },
    handleRow: {
        alignItems: "center",
        paddingTop: 16,
        paddingBottom: 8,
    },
    handle: {
        width: 48,
        height: 6,
        borderRadius: 3,
        backgroundColor: "rgba(255,255,255,0.2)",
    },
    headerRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 24,
        paddingBottom: 8,
    },
    closeBtn: {
        padding: 8,
        marginLeft: -8,
        borderRadius: 20,
    },
    headerTitle: {
        fontSize: SIZES.sm,
        fontWeight: "600",
        color: "rgba(255,255,255,0.5)",
        letterSpacing: 2,
        textTransform: "uppercase",
    },
    resetText: {
        color: COLORS.primary,
        fontWeight: "500",
        fontSize: SIZES.sm,
        padding: 8,
        marginRight: -8,
    },
    toggleContainer: {
        paddingHorizontal: 24,
        paddingBottom: 8,
    },
    toggleBg: {
        flexDirection: "row",
        backgroundColor: "rgba(16,22,35,0.8)",
        borderRadius: SIZES.radius.md,
        padding: 6,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.05)",
        position: "relative",
    },
    toggleIndicator: {
        position: "absolute",
        left: 6,
        top: 6,
        bottom: 6,
        width: "48%",
        backgroundColor: COLORS.primary,
        borderRadius: 10,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 5,
    },
    toggleIndicatorRight: {
        left: "50%",
    },
    toggleBtn: {
        flex: 1,
        paddingVertical: 10,
        alignItems: "center",
        zIndex: 10,
    },
    toggleText: {
        fontSize: SIZES.sm,
        fontWeight: "500",
        color: "rgba(255,255,255,0.6)",
    },
    toggleTextActive: {
        color: COLORS.white,
        fontWeight: "600",
    },
    amountSection: {
        alignItems: "center",
        paddingVertical: 16,
        gap: 4,
    },
    amountLabel: {
        color: "rgba(255,255,255,0.4)",
        fontSize: SIZES.sm,
        fontWeight: "500",
    },
    amountRow: {
        flexDirection: "row",
        alignItems: "baseline",
        gap: 4,
    },
    currencySymbol: {
        fontSize: 28,
        fontWeight: "700",
        color: COLORS.primary,
    },
    amountValue: {
        fontSize: 52,
        fontWeight: "800",
        color: COLORS.white,
        letterSpacing: -2,
        textShadowColor: "rgba(37,106,244,0.4)",
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 10,
    },
    scrollContent: {
        flex: 1,
    },
    sectionRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 24,
        marginBottom: 12,
    },
    sectionLabel: {
        fontSize: SIZES.xs,
        fontWeight: "700",
        color: "rgba(255,255,255,0.4)",
        letterSpacing: 2,
        textTransform: "uppercase",
        paddingHorizontal: 24,
        marginBottom: 12,
    },
    viewAllLink: {
        fontSize: SIZES.xs,
        color: COLORS.primary,
        fontWeight: "500",
    },
    typeToggleWrapper: {
        paddingTop: 16,
    },
    typeToggle: {
        flexDirection: "row",
        paddingHorizontal: 24,
        gap: 12,
    },
    typeBtn: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: SIZES.radius.sm,
        alignItems: "center",
        backgroundColor: "rgba(255,255,255,0.05)",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.05)",
    },
    typeBtnExpense: {
        backgroundColor: "rgba(255,107,0,0.15)",
        borderColor: COLORS.neonOrange,
    },
    typeBtnIncome: {
        backgroundColor: "rgba(0,230,118,0.15)",
        borderColor: COLORS.neonGreen,
    },
    typeText: {
        fontSize: SIZES.sm,
        fontWeight: "500",
        color: "rgba(255,255,255,0.5)",
    },
    typeTextActive: {
        color: COLORS.white,
        fontWeight: "600",
    },
    dateSection: {
        paddingTop: 16,
    },
    dateRow: {
        paddingHorizontal: 24,
        flexDirection: "row",
        gap: 12,
    },
    dateCard: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "rgba(255,255,255,0.05)",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.05)",
        borderRadius: SIZES.radius.md,
        padding: 12,
        marginHorizontal: 24,
    },
    dateContent: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    dateIconBox: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: "rgba(37,106,244,0.2)",
        alignItems: "center",
        justifyContent: "center",
    },
    dateMain: {
        fontSize: SIZES.sm,
        fontWeight: "600",
        color: COLORS.white,
    },
    dateSub: {
        fontSize: 10,
        color: "rgba(255,255,255,0.4)",
    },
    dateBadge: {
        fontSize: SIZES.xs,
        color: "rgba(255,255,255,0.4)",
        backgroundColor: "rgba(255,255,255,0.05)",
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        marginTop: 2,
        overflow: "hidden",
    },
    noteSection: {
        paddingTop: 16,
    },
    noteInput: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(255,255,255,0.05)",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.05)",
        borderRadius: SIZES.radius.md,
        marginHorizontal: 24,
        paddingHorizontal: 12,
        height: 44,
        gap: 8,
    },
    noteTextInput: {
        flex: 1,
        color: COLORS.white,
        fontSize: SIZES.sm,
    },
    optionalText: {
        fontWeight: "400",
        color: "rgba(255,255,255,0.2)",
        textTransform: "none",
        fontSize: 10,
        letterSpacing: 0,
    },
    numpadSection: {
        paddingTop: 20,
        paddingBottom: 16,
    },
    confirmBar: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        padding: 24,
        paddingTop: 16,
        paddingBottom: 40,
    },
    confirmBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 56,
        backgroundColor: COLORS.primary,
        borderRadius: SIZES.radius.md,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 8,
    },
    confirmText: {
        color: COLORS.white,
        fontWeight: "700",
        fontSize: SIZES.lg,
        letterSpacing: 0.5,
    },
});
