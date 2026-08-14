import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";

import { useDailyLog } from "../../context/DailyLogContext";
import { Colors } from "../../theme/colors";
import { Spacing } from "../../theme/spacing";
import { Typography } from "../../theme/typography";

function formatDate(dateKey: string): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function JournalScreen() {
  const { allReflections } = useDailyLog();
  const reflections = allReflections();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Journal</Text>

        {reflections.length === 0 && (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons
              name="notebook-outline"
              size={32}
              color={Colors.stageLabel}
            />
            <Text style={styles.emptyText}>
              Your daily reflections will appear here once you save your
              first one.
            </Text>
          </View>
        )}

        {reflections.map((entry) => (
          <View key={entry.date} style={styles.card}>
            <Text style={styles.date}>{formatDate(entry.date)}</Text>
            <Text style={styles.body}>{entry.content}</Text>
          </View>
        ))}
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
    backgroundColor: Colors.cardCream,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
  },

  date: {
    ...Typography.label,
    color: Colors.stageLabel,
    textTransform: "none",
    letterSpacing: 0,
    marginBottom: 8,
  },

  body: {
    ...Typography.body,
    color: Colors.text,
    lineHeight: 26,
  },
});
