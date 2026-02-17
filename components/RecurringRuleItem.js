import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { COLORS, SIZES } from "../constants/theme";
import { getCategoryByKey } from "../constants/categories";
import GlassCard from "./GlassCard";

const RecurringRuleItem = ({
    rule,
    currencySymbol = "₪",
    onEdit,
    onDelete,
    onToggle,
}) => {
    const category = getCategoryByKey(rule.category);
    const isActive = rule.is_active !== false;

    const formatNextDate = (date) => {
        if (!date) return "";
        const d = date.toDate ? date.toDate() : new Date(date);
        return d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
        });
    };

    return (
        <GlassCard style={[styles.card, !isActive && styles.inactive]}>
            <View style={styles.iconBox}>
                <MaterialCommunityIcons
                    name={category.icon}
                    size={24}
                    color={COLORS.white}
                />
            </View>
            <View style={styles.info}>
                <View style={styles.topRow}>
                    <Text
                        style={[styles.title, !isActive && styles.inactiveText]}
                        numberOfLines={1}
                    >
                        {category.label}
                    </Text>
                    <Text
                        style={[
                            styles.amount,
                            !isActive && styles.inactiveText,
                        ]}
                    >
                        {currencySymbol}
                        {rule.amount?.toFixed(2)}
                    </Text>
                </View>
                <View style={styles.bottomRow}>
                    <Text style={styles.date}>
                        {isActive ? `Next: ` : "Paused"}
                        {isActive && (
                            <Text style={styles.dateHighlight}>
                                {formatNextDate(rule.next_trigger_date)}
                            </Text>
                        )}
                    </Text>
                    <View style={styles.actions}>
                        {isActive ? (
                            <>
                                <TouchableOpacity
                                    style={styles.actionBtn}
                                    onPress={onEdit}
                                >
                                    <MaterialCommunityIcons
                                        name="pencil-outline"
                                        size={18}
                                        color={COLORS.white}
                                    />
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.actionBtn}
                                    onPress={onDelete}
                                >
                                    <MaterialCommunityIcons
                                        name="delete-outline"
                                        size={18}
                                        color={COLORS.white}
                                    />
                                </TouchableOpacity>
                            </>
                        ) : (
                            <TouchableOpacity
                                style={styles.actionBtn}
                                onPress={onToggle}
                            >
                                <MaterialCommunityIcons
                                    name="play"
                                    size={18}
                                    color={COLORS.white}
                                />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </View>
        </GlassCard>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        borderRadius: SIZES.radius.md,
        gap: 16,
    },
    inactive: {
        opacity: 0.6,
    },
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: SIZES.radius.md,
        backgroundColor: "rgba(255,255,255,0.05)",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.1)",
        alignItems: "center",
        justifyContent: "center",
    },
    info: {
        flex: 1,
    },
    topRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 4,
    },
    title: {
        fontWeight: "700",
        color: COLORS.white,
        fontSize: SIZES.base,
        flex: 1,
        marginRight: 8,
    },
    inactiveText: {
        color: "#94a3b8",
        textDecorationLine: "line-through",
    },
    amount: {
        fontWeight: "700",
        color: COLORS.white,
        letterSpacing: -0.5,
    },
    bottomRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    date: {
        fontSize: SIZES.xs,
        color: "#94a3b8",
    },
    dateHighlight: {
        color: "#e2e8f0",
        fontWeight: "500",
    },
    actions: {
        flexDirection: "row",
        gap: 4,
    },
    actionBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: "center",
        justifyContent: "center",
    },
});

export default RecurringRuleItem;
