import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  Pressable,
  FlatList,
  Platform,
  Linking,
  Image,
} from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import DateTimePicker from "@react-native-community/datetimepicker";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  FadeIn,
  FadeOut,
  Layout,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { scheduleOnRN } from "react-native-worklets";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius, Spacing } from "@/constants/theme";
import {
  Reminder,
  getReminders,
  saveReminder,
  deleteReminder,
  getSettings,
  generateId,
  getIntervalForTimeframe,
  getEndDateForTimeframe,
} from "@/lib/storage";
import {
  requestNotificationPermission,
  scheduleReminderNotification,
} from "@/lib/notifications";

const emptyImage = require("@/assets/empty-reminders.png");

type TimeframeOption = "1day" | "1week" | "1month" | "custom";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function TimeframePill({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.95);
      }}
      onPressOut={() => {
        scale.value = withSpring(1);
      }}
      style={[
        styles.pill,
        {
          backgroundColor: selected ? theme.primary : theme.backgroundSecondary,
          borderColor: selected ? theme.primary : theme.border,
        },
        animatedStyle,
      ]}
    >
      <ThemedText
        type="small"
        style={{ color: selected ? "#FFFFFF" : theme.text, fontWeight: "600" }}
      >
        {label}
      </ThemedText>
    </AnimatedPressable>
  );
}

function ReminderCard({
  reminder,
  onDelete,
}: {
  reminder: Reminder;
  onDelete: () => void;
}) {
  const { theme } = useTheme();
  const translateX = useSharedValue(0);
  const deleteThreshold = -80;

  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .onUpdate((event) => {
      if (event.translationX < 0) {
        translateX.value = Math.max(event.translationX, -100);
      }
    })
    .onEnd(() => {
      if (translateX.value < deleteThreshold) {
        scheduleOnRN(onDelete);
      }
      translateX.value = withSpring(0);
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const formatNextReminder = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffHours = Math.floor((timestamp - now.getTime()) / (1000 * 60 * 60));

    if (diffHours < 1) return "Soon";
    if (diffHours < 24) return `In ${diffHours}h`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "Tomorrow";
    return `In ${diffDays} days`;
  };

  const getTimeframeLabel = (timeframe: string) => {
    switch (timeframe) {
      case "1day":
        return "1 Day";
      case "1week":
        return "1 Week";
      case "1month":
        return "1 Month";
      default:
        return "Custom";
    }
  };

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        entering={FadeIn}
        exiting={FadeOut}
        layout={Layout.springify()}
        style={[
          styles.reminderCard,
          { backgroundColor: theme.backgroundDefault },
          animatedStyle,
        ]}
      >
        <View style={styles.reminderContent}>
          <ThemedText type="body" numberOfLines={2} style={styles.reminderText}>
            {reminder.text}
          </ThemedText>
          <View style={styles.reminderMeta}>
            <View
              style={[styles.timeframeBadge, { backgroundColor: theme.primary + "20" }]}
            >
              <ThemedText
                type="caption"
                style={{ color: theme.primary, fontWeight: "500" }}
              >
                {getTimeframeLabel(reminder.timeframe)}
              </ThemedText>
            </View>
            <ThemedText type="caption" style={{ color: theme.textSecondary }}>
              {formatNextReminder(reminder.nextNotificationAt)}
            </ThemedText>
          </View>
        </View>
        <Pressable
          onPress={onDelete}
          hitSlop={12}
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
        >
          <Feather name="trash-2" size={18} color={theme.error} />
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
}

export default function RemindMeScreen() {
  const { theme } = useTheme();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const inputRef = useRef<TextInput>(null);

  const [text, setText] = useState("");
  const [selectedTimeframe, setSelectedTimeframe] = useState<TimeframeOption>("1day");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customDate, setCustomDate] = useState(new Date());
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const loadReminders = useCallback(async () => {
    const data = await getReminders();
    setReminders(data.filter((r) => r.isActive));
  }, []);

  useEffect(() => {
    loadReminders();
    requestNotificationPermission().then(setHasPermission);
  }, [loadReminders]);

  const handleCreateReminder = async () => {
    if (!text.trim()) return;

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    const settings = await getSettings();
    const timeframe = selectedTimeframe === "custom" ? "1day" : selectedTimeframe;
    const intervalHours = getIntervalForTimeframe(timeframe, settings);

    const now = Date.now();
    const nextNotificationAt =
      selectedTimeframe === "custom"
        ? customDate.getTime()
        : now + intervalHours * 60 * 60 * 1000;

    const reminder: Reminder = {
      id: generateId(),
      text: text.trim(),
      createdAt: now,
      timeframe: selectedTimeframe === "custom" ? "custom" : timeframe,
      customDate: selectedTimeframe === "custom" ? customDate.getTime() : undefined,
      intervalHours,
      nextNotificationAt,
      isActive: true,
    };

    await saveReminder(reminder);
    await scheduleReminderNotification(reminder);
    await loadReminders();

    setText("");
    setSelectedTimeframe("1day");
  };

  const handleDeleteReminder = async (id: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    await deleteReminder(id);
    await loadReminders();
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Image source={emptyImage} style={styles.emptyImage} resizeMode="contain" />
      <ThemedText
        type="body"
        style={{ color: theme.textSecondary, textAlign: "center" }}
      >
        No reminders yet. Add one above!
      </ThemedText>
    </View>
  );

  const renderPermissionRequest = () => (
    <View style={styles.permissionContainer}>
      <ThemedText type="body" style={{ textAlign: "center", marginBottom: Spacing.lg }}>
        Enable notifications to receive reminders
      </ThemedText>
      {Platform.OS !== "web" ? (
        <Button
          variant="outline"
          onPress={async () => {
            try {
              await Linking.openSettings();
            } catch {
              // Settings not available
            }
          }}
        >
          Open Settings
        </Button>
      ) : (
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          Run in Expo Go to enable notifications
        </ThemedText>
      )}
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <View
        style={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: tabBarHeight + Spacing.lg,
          },
        ]}
      >
        <View style={styles.inputSection}>
          <TextInput
            ref={inputRef}
            value={text}
            onChangeText={setText}
            placeholder="What do you need to remember?"
            placeholderTextColor={theme.textSecondary}
            multiline
            maxLength={200}
            style={[
              styles.textInput,
              {
                backgroundColor: theme.backgroundDefault,
                color: theme.text,
                borderColor: theme.border,
              },
            ]}
          />
          <ThemedText
            type="caption"
            style={{ color: theme.textSecondary, alignSelf: "flex-end" }}
          >
            {text.length}/200
          </ThemedText>

          <View style={styles.pillsContainer}>
            <TimeframePill
              label="1 Day"
              selected={selectedTimeframe === "1day"}
              onPress={() => setSelectedTimeframe("1day")}
            />
            <TimeframePill
              label="1 Week"
              selected={selectedTimeframe === "1week"}
              onPress={() => setSelectedTimeframe("1week")}
            />
            <TimeframePill
              label="1 Month"
              selected={selectedTimeframe === "1month"}
              onPress={() => setSelectedTimeframe("1month")}
            />
          </View>

          <Pressable
            onPress={() => setShowDatePicker(true)}
            style={({ pressed }) => [
              styles.customDateButton,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Feather name="calendar" size={16} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 6 }}>
              {selectedTimeframe === "custom"
                ? customDate.toLocaleDateString()
                : "Custom date"}
            </ThemedText>
          </Pressable>

          {showDatePicker && (
            <DateTimePicker
              value={customDate}
              mode="datetime"
              display="default"
              minimumDate={new Date()}
              onChange={(event, date) => {
                setShowDatePicker(Platform.OS === "ios");
                if (date) {
                  setCustomDate(date);
                  setSelectedTimeframe("custom");
                }
              }}
            />
          )}

          <Button
            onPress={handleCreateReminder}
            disabled={!text.trim()}
            style={styles.createButton}
          >
            Set Reminder
          </Button>
        </View>

        {hasPermission === false ? (
          renderPermissionRequest()
        ) : (
          <FlatList
            data={reminders}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <ReminderCard
                reminder={item}
                onDelete={() => handleDeleteReminder(item.id)}
              />
            )}
            ListEmptyComponent={renderEmptyState}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  inputSection: {
    marginBottom: Spacing.xl,
  },
  textInput: {
    fontSize: 18,
    minHeight: 80,
    maxHeight: 120,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    textAlignVertical: "top",
    marginBottom: Spacing.xs,
  },
  pillsContainer: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  pill: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    borderWidth: 1,
  },
  customDateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  createButton: {
    marginTop: Spacing.sm,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: Spacing.xl,
  },
  reminderCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  reminderContent: {
    flex: 1,
    marginRight: Spacing.md,
  },
  reminderText: {
    marginBottom: Spacing.xs,
  },
  reminderMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  timeframeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
  },
  emptyImage: {
    width: 180,
    height: 180,
    marginBottom: Spacing.xl,
    opacity: 0.8,
  },
  permissionContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
  },
});
