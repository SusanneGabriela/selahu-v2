import { router } from "expo-router";
import { Pressable, SafeAreaView, StyleSheet, Text, View } from "react-native";

import { Colors } from "../theme/colors";
import { Typography } from "../theme/typography";

export default function CompletionScreen() {
  function handleDone() {
    router.replace("/");
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.page}>
        <Text style={styles.title}>Today is Complete</Text>

        <Text style={styles.emoji}>🌱</Text>

        <Text style={styles.message}>
          Your tree grew a little today.
        </Text>

        <Text style={styles.quote}>
          Every small decision shapes the person you are becoming.
        </Text>

        <View style={{ flex: 1 }} />

        <View style={styles.divider} />

        <Pressable onPress={handleDone}>
          <Text style={styles.button}>Return Home →</Text>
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
    paddingHorizontal: 36,
    paddingTop: 132,
  },

  title: {
    ...Typography.title,
    color: Colors.primary,
    marginBottom: 40,
  },

  emoji: {
    fontSize: 72,
    textAlign: "center",
    marginBottom: 32,
  },

  message: {
    ...Typography.heading,
    color: Colors.primary,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 34,
  },

  quote: {
    ...Typography.quote,
    color: Colors.quote,
    textAlign: "center",
    lineHeight: 30,
  },

  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginBottom: 24,
  },

  button: {
    ...Typography.button,
    color: Colors.primary,
    textAlign: "center",
  },
});
