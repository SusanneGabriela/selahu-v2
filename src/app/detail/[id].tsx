import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useDailyLog } from "../../context/DailyLogContext";
import { useIdentities } from "../../context/IdentityContext";
import { Colors } from "../../theme/colors";
import { Spacing } from "../../theme/spacing";
import { Typography } from "../../theme/typography";

export default function IdentityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const { identities, updateVision, updateActions } = useIdentities();
  const {
    getTodayEntry,
    isClosedToday,
    markLived,
    markNotToday,
    hasReflectionToday,
  } = useDailyLog();

  const identity = identities.find((item) => item.id === id);

  const [editingVision, setEditingVision] = useState(false);
  const [visionDraft, setVisionDraft] = useState(identity?.vision ?? "");

  const [editingActions, setEditingActions] = useState(false);
  const [newActionText, setNewActionText] = useState("");

  const todayEntry = identity ? getTodayEntry(identity.id) : undefined;
  const closedToday = identity ? isClosedToday(identity.id) : false;

  const [checkedActions, setCheckedActions] = useState<number[]>(
    todayEntry?.completedActions ?? []
  );

  if (!identity) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.error}>Identity not found.</Text>
      </SafeAreaView>
    );
  }

  // Nested function declarations below don't retain the narrowing from
  // the guard above, so bind to a fresh const that TS can track.
  const currentIdentity = identity;

  function toggleAction(index: number) {
    if (closedToday) return;

    setCheckedActions((previous) =>
      previous.includes(index)
        ? previous.filter((i) => i !== index)
        : [...previous, index]
    );
  }

  function afterClosing() {
    // isClosedToday/areAllClosedToday read from context state, which
    // hasn't re-rendered yet right after markLived/markNotToday in the
    // same tick -- so we compute "all closed" manually here, treating
    // this identity as closed (since we just closed it) rather than
    // trusting the stale read for it specifically.
    const allClosed = identities.every((other) =>
      other.id === currentIdentity.id ? true : isClosedToday(other.id)
    );

    if (allClosed && !hasReflectionToday()) {
      router.replace("/reflection");
    } else {
      router.back();
    }
  }

  function handleLivedToday() {
    markLived(currentIdentity.id, checkedActions);
    afterClosing();
  }

  function handleNotToday() {
    markNotToday(currentIdentity.id);
    afterClosing();
  }

  function saveVision() {
    updateVision(currentIdentity.id, visionDraft);
    setEditingVision(false);
  }

  function addAction() {
    const trimmed = newActionText.trim();
    if (!trimmed) return;

    updateActions(currentIdentity.id, [...currentIdentity.actions, trimmed]);
    setNewActionText("");
  }

  function removeAction(index: number) {
    updateActions(
      currentIdentity.id,
      currentIdentity.actions.filter((_, i) => i !== index)
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
          hitSlop={10}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.primary} />
        </Pressable>

        <Text style={styles.title}>{identity.name}</Text>

        {/* ---------------------------------------------------
            IDENTITY VISION
            Read-only until long-pressed.
        --------------------------------------------------- */}
        <Pressable
          onLongPress={() => {
            setVisionDraft(identity.vision);
            setEditingVision(true);
          }}
          style={styles.section}
        >
          <Text style={styles.heading}>Identity Vision</Text>

          {editingVision ? (
            <>
              <TextInput
                style={styles.visionInput}
                multiline
                value={visionDraft}
                onChangeText={setVisionDraft}
                autoFocus
                textAlignVertical="top"
              />
              <Pressable style={styles.saveLink} onPress={saveVision}>
                <Text style={styles.saveLinkText}>Save</Text>
              </Pressable>
            </>
          ) : (
            <Text style={styles.vision}>{identity.vision}</Text>
          )}
        </Pressable>

        {/* ---------------------------------------------------
            TODAY'S ACTIONS
            Long-press reveals add/remove controls.
        --------------------------------------------------- */}
        <Pressable
          onLongPress={() => setEditingActions((previous) => !previous)}
          style={styles.section}
        >
          <Text style={styles.heading}>Today's Actions</Text>

          {identity.actions.length === 0 && (
            <Text style={styles.emptyActions}>No actions yet.</Text>
          )}

          {identity.actions.map((action, index) => {
            const checked = checkedActions.includes(index);

            return (
              <View key={`${action}-${index}`} style={styles.actionRow}>
                <Pressable
                  style={styles.actionCheckRow}
                  onPress={() => toggleAction(index)}
                  disabled={closedToday}
                >
                  <MaterialCommunityIcons
                    name={checked ? "check-circle" : "circle-outline"}
                    size={22}
                    color={checked ? Colors.success : Colors.muted}
                  />
                  <Text
                    style={[
                      styles.actionText,
                      checked && styles.actionTextChecked,
                    ]}
                  >
                    {action}
                  </Text>
                </Pressable>

                {editingActions && (
                  <Pressable onPress={() => removeAction(index)} hitSlop={8}>
                    <MaterialCommunityIcons
                      name="close"
                      size={18}
                      color={Colors.danger}
                    />
                  </Pressable>
                )}
              </View>
            );
          })}

          {editingActions && (
            <View style={styles.addActionRow}>
              <TextInput
                style={styles.addActionInput}
                placeholder="Add an action"
                placeholderTextColor={Colors.muted}
                value={newActionText}
                onChangeText={setNewActionText}
                onSubmitEditing={addAction}
              />
              <Pressable onPress={addAction} hitSlop={8}>
                <MaterialCommunityIcons name="plus-circle" size={26} color={Colors.primary} />
              </Pressable>
            </View>
          )}
        </Pressable>

        {/* ---------------------------------------------------
            LIVED TODAY / NOT TODAY
        --------------------------------------------------- */}
        <View style={styles.footer}>
          {closedToday ? (
            <Text style={styles.closedText}>
              {todayEntry?.status === "lived"
                ? "✓ You lived this identity today"
                : "You marked this as not today"}
            </Text>
          ) : (
            <>
              <Pressable style={styles.livedButton} onPress={handleLivedToday}>
                <Text style={styles.livedButtonText}>
                  I lived this identity today
                </Text>
              </Pressable>

              <Pressable onPress={handleNotToday} hitSlop={10}>
                <Text style={styles.notTodayText}>not today</Text>
              </Pressable>
            </>
          )}
        </View>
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
    paddingBottom: 60,
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    marginBottom: 8,
  },

  title: {
    ...Typography.title,
    color: Colors.primary,
    marginBottom: 32,
  },

  section: {
    marginBottom: 32,
  },

  heading: {
    ...Typography.heading,
    color: Colors.primary,
    marginBottom: 14,
  },

  vision: {
    ...Typography.body,
    color: Colors.text,
    lineHeight: 28,
  },

  visionInput: {
    ...Typography.body,
    color: Colors.text,
    lineHeight: 28,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    padding: 14,
    minHeight: 100,
  },

  saveLink: {
    alignSelf: "flex-end",
    marginTop: 10,
  },

  saveLinkText: {
    ...Typography.small,
    color: Colors.primary,
    fontWeight: "600" as const,
  },

  emptyActions: {
    ...Typography.small,
    color: Colors.muted,
  },

  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
  },

  actionCheckRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },

  actionText: {
    ...Typography.body,
    color: Colors.text,
  },

  actionTextChecked: {
    color: Colors.muted,
    textDecorationLine: "line-through",
  },

  addActionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 12,
  },

  addActionInput: {
    flex: 1,
    ...Typography.small,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: Colors.text,
  },

  footer: {
    marginTop: 12,
    alignItems: "center",
  },

  livedButton: {
    width: "100%",
    backgroundColor: Colors.primary,
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: "center",
  },

  livedButtonText: {
    ...Typography.button,
    color: "#FFFFFF",
  },

  notTodayText: {
    ...Typography.small,
    color: Colors.stageLabel,
    marginTop: 12,
  },

  closedText: {
    ...Typography.body,
    color: Colors.primary,
    textAlign: "center",
    paddingVertical: 10,
  },

  error: {
    fontSize: 20,
    textAlign: "center",
    marginTop: 60,
  },
});
