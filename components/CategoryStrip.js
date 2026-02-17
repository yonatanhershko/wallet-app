import React from "react";
import {
    View,
    TouchableOpacity,
    Text,
    ScrollView,
    StyleSheet,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { COLORS, SIZES } from "../constants/theme";
import { CATEGORIES } from "../constants/categories";

const CategoryStrip = ({ selected, onSelect, categories }) => {
    const items = categories || CATEGORIES.slice(0, 5);

    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.container}
        >
            {items.map((cat) => {
                const isActive = selected === cat.key;
                return (
                    <TouchableOpacity
                        key={cat.key}
                        style={styles.item}
                        onPress={() => onSelect(cat.key)}
                        activeOpacity={0.7}
                    >
                        <View
                            style={[
                                styles.iconBox,
                                isActive && styles.iconBoxActive,
                            ]}
                        >
                            <MaterialCommunityIcons
                                name={cat.icon}
                                size={28}
                                color={
                                    isActive
                                        ? COLORS.white
                                        : "rgba(255,255,255,0.6)"
                                }
                            />
                        </View>
                        <Text
                            style={[
                                styles.label,
                                isActive && styles.labelActive,
                            ]}
                        >
                            {cat.displayLabel}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        gap: 16,
        paddingHorizontal: 24,
        paddingBottom: 8,
    },
    item: {
        alignItems: "center",
        gap: 8,
        minWidth: 72,
    },
    iconBox: {
        width: 60,
        height: 60,
        borderRadius: SIZES.radius.lg,
        backgroundColor: "rgba(255,255,255,0.05)",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.05)",
        alignItems: "center",
        justifyContent: "center",
    },
    iconBoxActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 8,
    },
    label: {
        fontSize: SIZES.xs + 2,
        fontWeight: "500",
        color: "rgba(255,255,255,0.5)",
    },
    labelActive: {
        color: COLORS.white,
        fontWeight: "600",
    },
});

export default CategoryStrip;
