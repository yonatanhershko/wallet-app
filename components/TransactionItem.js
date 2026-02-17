import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { COLORS, SIZES } from "../constants/theme";
import { getCategoryByKey } from "../constants/categories";
import GlassCard from "./GlassCard";

const TransactionItem = ({ transaction, currencySymbol = "₪", onPress }) => {
    const isExpense = transaction.type === "EXPENSE";
    const category = getCategoryByKey(transaction.category);
    const amountColor = isExpense ? COLORS.white : COLORS.neonGreen;
    const prefix = isExpense ? "-" : "+";

    const formatDate = (date) => {
        if (!date) return "";
        const d = date.toDate ? date.toDate() : new Date(date);
        const now = new Date();
        const diff = now - d;
        const oneDay = 86400000;

        if (diff < oneDay && d.getDate() === now.getDate()) {
            return `Today, ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
        } else if (diff < 2 * oneDay) {
            return `Yesterday, ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
        }
        return d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
        });
    };

    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
            <GlassCard style={styles.card}>
                <View style={styles.iconContainer}>
                    <MaterialCommunityIcons
                        name={category.icon}
                        size={24}
                        color={COLORS.white}
                    />
                </View>
                <View style={styles.info}>
                    <Text style={styles.title} numberOfLines={1}>
                        {transaction.note || category.label}
                    </Text>
                    <Text style={styles.date}>
                        {formatDate(transaction.date)}
                    </Text>
                </View>
                <Text style={[styles.amount, { color: amountColor }]}>
                    {prefix} {currencySymbol}
                    {Math.abs(transaction.amount).toFixed(2)}
                </Text>
            </GlassCard>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 16,
        borderRadius: SIZES.radius.md,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: COLORS.surfaceDark,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.1)",
    },
    info: {
        flex: 1,
        marginLeft: 16,
    },
    title: {
        fontSize: SIZES.base,
        fontWeight: "700",
        color: COLORS.white,
    },
    date: {
        fontSize: SIZES.xs,
        color: "#94a3b8",
        marginTop: 2,
    },
    amount: {
        fontSize: SIZES.base,
        fontWeight: "700",
    },
});

export default TransactionItem;
