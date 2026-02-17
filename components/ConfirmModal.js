import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Modal } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { COLORS, SIZES } from "../constants/theme";

const ConfirmModal = ({ visible, onCancel, onConfirm, title, message }) => {
    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={styles.overlay}>
                <View style={styles.modal}>
                    {/* Warning Icon */}
                    <View style={styles.iconSection}>
                        <View style={styles.iconGlow} />
                        <View style={styles.iconCircle}>
                            <MaterialCommunityIcons
                                name="alert"
                                size={36}
                                color={COLORS.danger}
                            />
                        </View>
                    </View>

                    {/* Text */}
                    <View style={styles.textSection}>
                        <Text style={styles.title}>
                            {title || "Reset All Data?"}
                        </Text>
                        <Text style={styles.message}>
                            {message ||
                                "Are you sure you want to reset all data? This action cannot be undone. All your transaction history will be permanently deleted."}
                        </Text>
                    </View>

                    {/* Buttons */}
                    <View style={styles.buttons}>
                        <TouchableOpacity
                            style={styles.dangerBtn}
                            onPress={onConfirm}
                            activeOpacity={0.8}
                        >
                            <MaterialCommunityIcons
                                name="delete-forever"
                                size={20}
                                color={COLORS.white}
                            />
                            <Text style={styles.dangerBtnText}>
                                Yes, Reset Data
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.cancelBtn}
                            onPress={onCancel}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.cancelBtnText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Bottom stripe */}
                    <View style={styles.stripe}>
                        <MaterialCommunityIcons
                            name="information-outline"
                            size={12}
                            color={COLORS.danger}
                        />
                        <Text style={styles.stripeText}>
                            IRREVERSIBLE ACTION
                        </Text>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.8)",
        justifyContent: "center",
        alignItems: "center",
        padding: 16,
    },
    modal: {
        width: "100%",
        maxWidth: 340,
        backgroundColor: "#1a202e",
        borderRadius: SIZES.radius.lg,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "rgba(100,116,139,0.5)",
    },
    iconSection: {
        paddingTop: 32,
        paddingBottom: 16,
        alignItems: "center",
        justifyContent: "center",
    },
    iconGlow: {
        position: "absolute",
        width: 64,
        height: 64,
        backgroundColor: COLORS.danger,
        borderRadius: 32,
        opacity: 0.2,
    },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: "rgba(255,59,48,0.1)",
        borderWidth: 1,
        borderColor: "rgba(255,59,48,0.2)",
        alignItems: "center",
        justifyContent: "center",
    },
    textSection: {
        paddingHorizontal: 24,
        paddingBottom: 24,
        alignItems: "center",
        gap: 8,
    },
    title: {
        fontSize: SIZES.xl,
        fontWeight: "700",
        color: COLORS.white,
        textAlign: "center",
    },
    message: {
        fontSize: SIZES.sm,
        color: "#94a3b8",
        textAlign: "center",
        lineHeight: 20,
    },
    buttons: {
        paddingHorizontal: 24,
        paddingBottom: 24,
        gap: 12,
    },
    dangerBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        height: 48,
        backgroundColor: COLORS.danger,
        borderRadius: SIZES.radius.md,
        gap: 8,
        shadowColor: COLORS.danger,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 8,
    },
    dangerBtnText: {
        color: COLORS.white,
        fontWeight: "600",
        fontSize: SIZES.md,
    },
    cancelBtn: {
        height: 48,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: SIZES.radius.md,
        borderWidth: 1,
        borderColor: "rgba(100,116,139,0.5)",
    },
    cancelBtnText: {
        color: "#cbd5e1",
        fontWeight: "500",
        fontSize: SIZES.md,
    },
    stripe: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        paddingVertical: 8,
        backgroundColor: "rgba(255,59,48,0.1)",
        borderTopWidth: 1,
        borderTopColor: "rgba(255,59,48,0.1)",
    },
    stripeText: {
        fontSize: 10,
        fontWeight: "700",
        letterSpacing: 2,
        color: COLORS.danger,
    },
});

export default ConfirmModal;
