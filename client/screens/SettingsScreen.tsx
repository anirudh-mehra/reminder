import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  Switch,
  ScrollView,
  Image,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Slider from "@react-native-community/slider";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius, Spacing } from "@/constants/theme";
import { Settings, getSettings, saveSettings } from "@/lib/storage";

const brainAvatar = require("@/assets/brain-avatar.png");

export default function SettingsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const [settings, setSettings] = useState<Settings>({
    displayName: "You",
    notificationSound: true,
    dayIntervalHours: 3,
    weekIntervalHours: 6,
    monthIntervalHours: 18,
  });

  const loadSettings = useCallback(async () => {
    const data = await getSettings();
    setSettings(data);
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const updateSetting = async <K extends keyof Settings>(
    key: K,
    value: Settings[K]
  ) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    await saveSettings({ [key]: value });
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Spacing.xl,
            paddingBottom: insets.bottom + Spacing.xl,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileSection}>
          <Image source={brainAvatar} style={styles.avatar} resizeMode="cover" />
          <View style={styles.nameInputContainer}>
            <ThemedText type="caption" style={{ color: theme.textSecondary }}>
              Display Name
            </ThemedText>
            <TextInput
              value={settings.displayName}
              onChangeText={(value) => updateSetting("displayName", value)}
              placeholder="Your name"
              placeholderTextColor={theme.textSecondary}
              style={[
                styles.nameInput,
                {
                  backgroundColor: theme.backgroundDefault,
                  color: theme.text,
                  borderColor: theme.border,
                },
              ]}
            />
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Notifications
          </ThemedText>
          <View
            style={[
              styles.settingRow,
              { backgroundColor: theme.backgroundDefault },
            ]}
          >
            <ThemedText type="body">Notification Sound</ThemedText>
            <Switch
              value={settings.notificationSound}
              onValueChange={(value) => updateSetting("notificationSound", value)}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor={Platform.OS === "android" ? theme.backgroundRoot : undefined}
            />
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Reminder Intervals
          </ThemedText>

          <View
            style={[styles.sliderCard, { backgroundColor: theme.backgroundDefault }]}
          >
            <View style={styles.sliderHeader}>
              <ThemedText type="body">1 Day Reminders</ThemedText>
              <ThemedText type="body" style={{ color: theme.primary }}>
                Every {settings.dayIntervalHours}h
              </ThemedText>
            </View>
            <Slider
              style={styles.slider}
              minimumValue={1}
              maximumValue={8}
              step={1}
              value={settings.dayIntervalHours}
              onSlidingComplete={(value) => updateSetting("dayIntervalHours", value)}
              minimumTrackTintColor={theme.primary}
              maximumTrackTintColor={theme.border}
              thumbTintColor={theme.primary}
            />
            <View style={styles.sliderLabels}>
              <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                1h
              </ThemedText>
              <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                8h
              </ThemedText>
            </View>
          </View>

          <View
            style={[styles.sliderCard, { backgroundColor: theme.backgroundDefault }]}
          >
            <View style={styles.sliderHeader}>
              <ThemedText type="body">1 Week Reminders</ThemedText>
              <ThemedText type="body" style={{ color: theme.primary }}>
                Every {settings.weekIntervalHours}h
              </ThemedText>
            </View>
            <Slider
              style={styles.slider}
              minimumValue={4}
              maximumValue={12}
              step={1}
              value={settings.weekIntervalHours}
              onSlidingComplete={(value) => updateSetting("weekIntervalHours", value)}
              minimumTrackTintColor={theme.primary}
              maximumTrackTintColor={theme.border}
              thumbTintColor={theme.primary}
            />
            <View style={styles.sliderLabels}>
              <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                4h
              </ThemedText>
              <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                12h
              </ThemedText>
            </View>
          </View>

          <View
            style={[styles.sliderCard, { backgroundColor: theme.backgroundDefault }]}
          >
            <View style={styles.sliderHeader}>
              <ThemedText type="body">1 Month Reminders</ThemedText>
              <ThemedText type="body" style={{ color: theme.primary }}>
                Every {settings.monthIntervalHours}h
              </ThemedText>
            </View>
            <Slider
              style={styles.slider}
              minimumValue={12}
              maximumValue={48}
              step={6}
              value={settings.monthIntervalHours}
              onSlidingComplete={(value) => updateSetting("monthIntervalHours", value)}
              minimumTrackTintColor={theme.primary}
              maximumTrackTintColor={theme.border}
              thumbTintColor={theme.primary}
            />
            <View style={styles.sliderLabels}>
              <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                12h
              </ThemedText>
              <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                48h
              </ThemedText>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            About
          </ThemedText>
          <View
            style={[
              styles.aboutCard,
              { backgroundColor: theme.backgroundDefault },
            ]}
          >
            <ThemedText type="body" style={{ marginBottom: Spacing.xs }}>
              I won't let you forget
            </ThemedText>
            <ThemedText type="caption" style={{ color: theme.textSecondary }}>
              Version 1.0.0
            </ThemedText>
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.xl,
    marginRight: Spacing.lg,
  },
  nameInputContainer: {
    flex: 1,
  },
  nameInput: {
    fontSize: 16,
    height: 44,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginTop: Spacing.xs,
  },
  section: {
    marginBottom: Spacing["2xl"],
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  sliderCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  sliderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  slider: {
    width: "100%",
    height: 40,
  },
  sliderLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  aboutCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
});
