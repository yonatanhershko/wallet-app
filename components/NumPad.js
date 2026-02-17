import React from "react";
import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { COLORS, SIZES } from "../constants/theme";

const NumPad = ({ onPress, onBackspace }) => {
    const keys = [
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
        "8",
        "9",
        ".",
        "0",
        "back",
    ];

    const handlePress = (key) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (key === "back") {
            onBackspace();
        } else {
            onPress(key);
        }
    };

    return (
        <View style={styles.container}>
            {keys.map((key) => (
                <TouchableOpacity
                    key={key}
                    style={styles.key}
                    onPress={() => handlePress(key)}
                    activeOpacity={0.6}
                >
                    {key === "back" ? (
                        <MaterialCommunityIcons
                            name="backspace-outline"
                            size={26}
                            color={COLORS.white}
                        />
                    ) : (
                        <Text style={styles.keyText}>{key}</Text>
                    )}
                </TouchableOpacity>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: 12,
        paddingHorizontal: 8,
    },
    key: {
        width: "30%",
        height: 60,
        borderRadius: SIZES.radius.md,
        alignItems: "center",
        justifyContent: "center",
    },
    keyText: {
        color: COLORS.white,
        fontSize: 26,
        fontWeight: "600",
    },
});

export default NumPad;
