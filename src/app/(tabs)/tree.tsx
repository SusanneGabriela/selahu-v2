import { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useDailyLog } from "../../context/DailyLogContext";
import { useIdentities } from "../../context/IdentityContext";
import { Typography } from "../../theme/typography";

const TREE_IMAGE = require("../../../assets/images/selahu-tree-hero.png");

function growthCaption(points: number): string {
  if (points === 0) return "Your becoming is just beginning.";
  if (points < 10) return "Your becoming is taking root.";
  if (points < 50) return "Your becoming is finding its shape.";
  if (points < 150) return "Your becoming is flourishing.";
  return "You have become who you were created to be.";
}

export default function TreeScreen() {
  const { identities } = useIdentities();
  const { totalGrowthPoints } = useDailyLog();

  const points = totalGrowthPoints();

  const earliestCreatedAt = identities.reduce<number | null>((earliest, identity) => {
    const createdAt = new Date(identity.createdAt).getTime();
    if (Number.isNaN(createdAt)) return earliest;
    return earliest === null ? createdAt : Math.min(earliest, createdAt);
  }, null);

  const dayCount = earliestCreatedAt
    ? Math.max(
        1,
        Math.ceil((Date.now() - earliestCreatedAt) / (1000 * 60 * 60 * 24)) + 1
      )
    : 1;

  // Subtle, slow "breathing" scale so the tree feels alive without
  // needing per-day art assets. Never shrinks below its resting size.
  const breath = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, {
          toValue: 1,
          duration: 4200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(breath, {
          toValue: 0,
          duration: 4200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();

    return () => loop.stop();
  }, [breath]);

  const scale = breath.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.015],
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Your Becoming is taking root.</Text>
        <Text style={styles.dayLabel}>Day {dayCount}</Text>

        <View style={styles.imageWrapper}>
          <Animated.Image
            source={TREE_IMAGE}
            resizeMode="cover"
            style={[styles.image, { transform: [{ scale }] }]}
          />
        </View>

        <Text style={styles.caption}>{growthCaption(points)}</Text>

        <Text style={styles.footnote}>
          The tree grows a little with every choice you make.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B2A1D",
  },

  content: {
    flex: 1,
    alignItems: "center",
    paddingTop: 40,
    paddingHorizontal: 24,
  },

  title: {
    ...Typography.heading,
    color: "#F8F3EA",
    textAlign: "center",
    marginBottom: 4,
  },

  dayLabel: {
    ...Typography.small,
    color: "rgba(248,243,234,0.7)",
    marginBottom: 20,
  },

  imageWrapper: {
    width: "100%",
    flex: 1,
    borderRadius: 24,
    overflow: "hidden",
  },

  image: {
    width: "100%",
    height: "100%",
  },

  caption: {
    ...Typography.body,
    color: "#F8F3EA",
    textAlign: "center",
    marginTop: 20,
  },

  footnote: {
    ...Typography.small,
    color: "rgba(248,243,234,0.7)",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 24,
  },
});
