import React from "react";
import { View, StyleSheet } from "react-native";
import { COLORS, SIZES } from "../constants/theme";

const GlassCard = ({ children, style, noBorder }) => {
    return (
        <View style={[styles.card, noBorder && styles.noBorder, style]}>
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.glassBg,
        borderWidth: 1,
        borderColor: COLORS.glassBorder,
        borderRadius: SIZES.radius.lg,
        overflow: "hidden",
    },
    noBorder: {
        borderWidth: 0,
    },
});

export default GlassCard;
