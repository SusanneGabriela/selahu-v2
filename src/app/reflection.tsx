import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useDailyLog } from "../context/DailyLogContext";
import { Colors } from "../theme/colors";
import { Typography } from "../theme/typography";

export default function ReflectionScreen() {
  const { todaysReflection, saveTodaysReflection } = useDailyLog();

  const [content, setContent] = useState(todaysReflection());

  function handleSave() {
    saveTodaysReflection(content);
    router.replace("/completion");
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.page}>
        <View style={styles.iconRow}>
          <MaterialCommunityIcons name="calendar-outline" size={20} color={Colors.primary} />
          <MaterialCommunityIcons
            name="weather-night"
            size={18}
            color={Colors.stageLabel}
            style={{ marginLeft: 10 }}
          />
        </View>

        <Text style={styles.title}>Future You...</Text>

        <Text style={styles.prompt}>What did you learn today?</Text>

        <TextInput
          style={styles.input}
          multiline
          placeholder="I solved a problem I was stuck on for hours. I felt proud."
          placeholderTextColor={Colors.muted}
          value={content}
          onChangeText={setContent}
          textAlignVertical="top"
        />

        <View style={{ flex: 1 }} />

        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save reflection</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  page: {
    flex: 1,
    paddingHorizontal: 32,
    paddingTop: 80,
    paddingBottom: 40,
  },

  iconRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },

  title: {
    ...Typography.title,
    color: Colors.primary,
    marginBottom: 20,
  },

  prompt: {
    ...Typography.heading,
    color: Colors.primary,
    marginBottom: 16,
  },

  input: {
    ...Typography.body,
    color: Colors.text,
    minHeight: 220,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 18,
    padding: 20,
    lineHeight: 28,
  },

  saveButton: {
    backgroundColor: Colors.primary,
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: "center",
  },

  saveButtonText: {
    ...Typography.button,
    color: "#FFFFFF",
  },
});
