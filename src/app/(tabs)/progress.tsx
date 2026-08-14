import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";

import { getGrowthStage } from "../../constants/growthStages";
import { getIdentityIcon } from "../../constants/identityIcons";
import { useDailyLog } from "../../context/DailyLogContext";
import { useIdentities } from "../../context/IdentityContext";
import { Colors } from "../../theme/colors";
import { Spacing } from "../../theme/spacing";
import { Typography } from "../../theme/typography";

export default function ProgressScreen() {
  const { identities } = useIdentities();
  const { daysLivedCount } = useDailyLog();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Your Progress</Text>

        {identities.length === 0 && (
          <Text style={styles.emptyText}>
            Once you create an identity, its growth journey will show up
            here.
          </Text>
        )}

        {identities.map((identity, index) => {
          const { icon, tint, cardTint } = getIdentityIcon(identity.name, index);
          const days = daysLivedCount(identity.id);
          const stage = getGrowthStage(days);

          return (
            <View
              key={identity.id}
              style={[
                styles.row,
                {
                  backgroundColor:
                    cardTint === "cream" ? Colors.cardCream : Colors.cardSage,
                },
              ]}
            >
              <View style={[styles.iconBadge, { borderColor: tint }]}>
                <MaterialCommunityIcons name={icon as any} size={20} color={tint} />
              </View>

              <View style={styles.textContainer}>
                <Text style={styles.name}>{identity.name}</Text>
                <Text style={styles.days}>
                  {days} {days === 1 ? "day" : "days"} lived
                </Text>
              </View>

              <View style={styles.stageBadge}>
                <MaterialCommunityIcons
                  name={stage.icon as any}
                  size={20}
                  color={Colors.stageLabel}
                />
                <Text style={styles.stageLabel}>{stage.label}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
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

  title: {
    ...Typography.title,
    color: Colors.primary,
    marginBottom: 28,
  },

  emptyText: {
    ...Typography.small,
    color: Colors.quote,
    textAlign: "center",
    paddingHorizontal: 20,
    paddingVertical: 40,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
  },

  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    backgroundColor: "rgba(255,255,255,0.55)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },

  textContainer: {
    flex: 1,
  },

  name: {
    ...Typography.heading,
    fontSize: 19,
    color: Colors.primary,
    marginBottom: 2,
  },

  days: {
    ...Typography.small,
    color: Colors.quote,
  },

  stageBadge: {
    alignItems: "center",
    gap: 2,
  },

  stageLabel: {
    ...Typography.label,
    color: Colors.stageLabel,
    textTransform: "none",
    letterSpacing: 0,
  },
});
