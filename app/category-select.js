import React, { useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SIZES } from "../constants/theme";
import { CATEGORIES } from "../constants/categories";

export default function CategorySelectScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const [selected, setSelected] = useState(params.selected || "");

    const handleSelect = (key) => {
        setSelected(key);
        // Navigate back with selected category
        router.back();
        // We'll use the parent's state management through params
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
                        size={24}
                        color="rgba(255,255,255,0.7)"
                    />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Select Category</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Grid */}
            <ScrollView
                contentContainerStyle={styles.grid}
                showsVerticalScrollIndicator={false}
            >
                {CATEGORIES.map((cat) => {
                    const isSelected = selected === cat.key;
                    return (
                        <TouchableOpacity
                            key={cat.key}
                            style={[
                                styles.gridItem,
                                isSelected && styles.gridItemSelected,
                            ]}
                            onPress={() => handleSelect(cat.key)}
                            activeOpacity={0.7}
                        >
                            <View
                                style={[
                                    styles.iconCircle,
                                    isSelected && styles.iconCircleSelected,
                                ]}
                            >
                                <MaterialCommunityIcons
                                    name={cat.icon}
                                    size={28}
                                    color={
                                        isSelected
                                            ? COLORS.primary
                                            : "rgba(255,255,255,0.8)"
                                    }
                                />
                            </View>
                            <Text
                                style={[
                                    styles.itemLabel,
                                    isSelected && styles.itemLabelSelected,
                                ]}
                            >
                                {cat.displayLabel}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#101622",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 24,
        paddingVertical: 8,
        position: "sticky",
        top: 0,
        zIndex: 10,
        backgroundColor: "rgba(16,22,34,0.8)",
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: {
        fontSize: SIZES.xl,
        fontWeight: "700",
        color: COLORS.white,
        letterSpacing: 0.5,
        textShadowColor: "rgba(37,106,244,0.5)",
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 10,
    },
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        padding: 16,
        paddingTop: 24,
        gap: 12,
    },
    gridItem: {
        width: "31%",
        aspectRatio: 1,
        backgroundColor: COLORS.glassBg,
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
        borderRadius: SIZES.radius.md,
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        padding: 16,
    },
    gridItemSelected: {
        backgroundColor: "rgba(37,106,244,0.1)",
        borderColor: COLORS.primary,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
        elevation: 5,
    },
    iconCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "rgba(255,255,255,0.05)",
        alignItems: "center",
        justifyContent: "center",
    },
    iconCircleSelected: {
        backgroundColor: "rgba(37,106,244,0.2)",
    },
    itemLabel: {
        fontSize: SIZES.xs,
        fontWeight: "500",
        color: "#9CA3AF",
        textAlign: "center",
    },
    itemLabelSelected: {
        color: COLORS.white,
        fontWeight: "600",
    },
});
