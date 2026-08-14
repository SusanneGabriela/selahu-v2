import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { PaywallModal } from "../components/PaywallModal";
import { getGrowthStage } from "../constants/growthStages";
import { getIdentityIcon } from "../constants/identityIcons";
import { useDailyLog } from "../context/DailyLogContext";
import { useIdentities } from "../context/IdentityContext";
import { Colors } from "../theme/colors";
import { Spacing } from "../theme/spacing";
import { Typography } from "../theme/typography";

const FREE_IDENTITY_LIMIT = 3;

export default function MyIdentitiesScreen() {
  const { identities } = useIdentities();
  const { daysLivedCount } = useDailyLog();

  const [paywallVisible, setPaywallVisible] = useState(false);

  function handleAddIdentity() {
    if (identities.length >= FREE_IDENTITY_LIMIT) {
      setPaywallVisible(true);
      return;
    }

    router.push("/new-identity");
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>My Identities</Text>

          <Pressable
            style={styles.addIconButton}
            onPress={handleAddIdentity}
            hitSlop={10}
          >
            <MaterialCommunityIcons name="plus" size={24} color={Colors.primary} />
          </Pressable>
        </View>

        {identities.length === 0 && (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons
              name="seed-outline"
              size={36}
              color={Colors.stageLabel}
            />
            <Text style={styles.emptyText}>
              No identities yet. Tap + to plant your first one.
            </Text>
          </View>
        )}

        {identities.map((identity, index) => {
          const { icon, tint, cardTint } = getIdentityIcon(identity.name, index);
          const stage = getGrowthStage(daysLivedCount(identity.id));

          return (
            <Pressable
              key={identity.id}
              style={[
                styles.card,
                {
                  backgroundColor:
                    cardTint === "cream" ? Colors.cardCream : Colors.cardSage,
                },
              ]}
              onPress={() => router.push(`/detail/${identity.id}`)}
            >
              <View style={[styles.iconBadge, { borderColor: tint }]}>
                <MaterialCommunityIcons name={icon as any} size={22} color={tint} />
              </View>

              <View style={styles.textContainer}>
                <Text style={styles.name}>{identity.name}</Text>

                {!!identity.vision && (
                  <Text style={styles.vision} numberOfLines={2}>
                    "{identity.vision}"
                  </Text>
                )}

                <View style={styles.stageRow}>
                  <MaterialCommunityIcons
                    name={stage.icon as any}
                    size={14}
                    color={Colors.stageLabel}
                  />
                  <Text style={styles.stageLabel}>{stage.label}</Text>
                </View>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <PaywallModal
        visible={paywallVisible}
        onClose={() => setPaywallVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  content: {
    padding: Spacing.xl,
    paddingBottom: 80,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 28,
  },

  title: {
    ...Typography.title,
    color: Colors.primary,
  },

  addIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 12,
  },

  emptyText: {
    ...Typography.small,
    color: Colors.quote,
    textAlign: "center",
    paddingHorizontal: 30,
  },

  card: {
    flexDirection: "row",
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
    alignItems: "flex-start",
  },

  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    backgroundColor: "rgba(255,255,255,0.55)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },

  textContainer: {
    flex: 1,
  },

  name: {
    ...Typography.heading,
    color: Colors.primary,
    marginBottom: 4,
  },

  vision: {
    ...Typography.quote,
    color: Colors.quote,
    marginBottom: 10,
  },

  stageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  stageLabel: {
    ...Typography.label,
    color: Colors.stageLabel,
    textTransform: "none",
    letterSpacing: 0,
  },
});
