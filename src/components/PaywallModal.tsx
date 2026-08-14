import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { Colors } from "../theme/colors";
import { Typography } from "../theme/typography";

type PaywallModalProps = {
  visible: boolean;
  onClose: () => void;
  /** Wire this up to RevenueCat's purchase flow when that's integrated. */
  onUpgrade?: () => void;
};

export function PaywallModal({ visible, onClose, onUpgrade }: PaywallModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.iconCircle}>
            <MaterialCommunityIcons name="tree" size={30} color={Colors.primary} />
          </View>

          <Text style={styles.title}>Grow without limits</Text>

          <Text style={styles.body}>
            Tree includes three identities, free forever. Grove removes the
            limit — and unlocks custom themes soon.
          </Text>

          <Pressable style={styles.upgradeButton} onPress={onUpgrade}>
            <Text style={styles.upgradeText}>Upgrade to Grove — €6.96/month</Text>
          </Pressable>

          <Pressable onPress={onClose}>
            <Text style={styles.dismiss}>Not now</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(11,61,42,0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
  },

  card: {
    width: "100%",
    backgroundColor: Colors.surface,
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
  },

  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.cardSage,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  title: {
    ...Typography.heading,
    color: Colors.primary,
    marginBottom: 10,
    textAlign: "center",
  },

  body: {
    ...Typography.small,
    color: Colors.quote,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 24,
  },

  upgradeButton: {
    width: "100%",
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 14,
  },

  upgradeText: {
    ...Typography.button,
    color: "#FFFFFF",
  },

  dismiss: {
    ...Typography.small,
    color: Colors.stageLabel,
  },
});
