import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  Pressable,
  FlatList,
  Platform,
  Image,
} from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius, Spacing } from "@/constants/theme";
import { SavedInfo, getSavedInfo, saveInfo, deleteInfo, generateId } from "@/lib/storage";

const emptyImage = require("@/assets/empty-info.png");

const TAGS = ["Credentials", "Numbers", "Important", "Ideas", "Links", "Other"];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function TagChip({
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
        styles.tagChip,
        {
          backgroundColor: selected ? theme.primary : theme.backgroundSecondary,
          borderColor: selected ? theme.primary : theme.border,
        },
        animatedStyle,
      ]}
    >
      <ThemedText
        type="small"
        style={{ color: selected ? "#FFFFFF" : theme.text, fontWeight: "500" }}
      >
        {label}
      </ThemedText>
    </AnimatedPressable>
  );
}

function InfoCard({
  info,
  onDelete,
}: {
  info: SavedInfo;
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

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString();
  };

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        entering={FadeIn}
        exiting={FadeOut}
        layout={Layout.springify()}
        style={[
          styles.infoCard,
          { backgroundColor: theme.backgroundDefault },
          animatedStyle,
        ]}
      >
        <View style={styles.infoContent}>
          <ThemedText type="body" numberOfLines={3} style={styles.infoText}>
            {info.text}
          </ThemedText>
          <View style={styles.infoMeta}>
            <View style={styles.tagsRow}>
              {info.tags.map((tag) => (
                <View
                  key={tag}
                  style={[styles.tagBadge, { backgroundColor: theme.primary + "20" }]}
                >
                  <ThemedText
                    type="caption"
                    style={{ color: theme.primary, fontWeight: "500" }}
                  >
                    {tag}
                  </ThemedText>
                </View>
              ))}
            </View>
            <ThemedText type="caption" style={{ color: theme.textSecondary }}>
              {formatDate(info.createdAt)}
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

export default function InfoSaveScreen() {
  const { theme } = useTheme();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();

  const [text, setText] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [savedInfoList, setSavedInfoList] = useState<SavedInfo[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTag, setFilterTag] = useState<string | null>(null);

  const loadSavedInfo = useCallback(async () => {
    const data = await getSavedInfo();
    setSavedInfoList(data);
  }, []);

  useEffect(() => {
    loadSavedInfo();
  }, [loadSavedInfo]);

  const handleToggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSaveInfo = async () => {
    if (!text.trim()) return;

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    const info: SavedInfo = {
      id: generateId(),
      text: text.trim(),
      tags: selectedTags.length > 0 ? selectedTags : ["Other"],
      createdAt: Date.now(),
    };

    await saveInfo(info);
    await loadSavedInfo();

    setText("");
    setSelectedTags([]);
  };

  const handleDeleteInfo = async (id: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    await deleteInfo(id);
    await loadSavedInfo();
  };

  const filteredInfo = savedInfoList.filter((info) => {
    const matchesSearch =
      !searchQuery || info.text.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag = !filterTag || info.tags.includes(filterTag);
    return matchesSearch && matchesTag;
  });

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Image source={emptyImage} style={styles.emptyImage} resizeMode="contain" />
      <ThemedText
        type="body"
        style={{ color: theme.textSecondary, textAlign: "center" }}
      >
        No saved info yet. Save something important above!
      </ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: tabBarHeight + Spacing.lg,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.inputSection}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Save something important..."
            placeholderTextColor={theme.textSecondary}
            multiline
            maxLength={500}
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
            {text.length}/500
          </ThemedText>

          <View style={styles.tagsContainer}>
            {TAGS.map((tag) => (
              <TagChip
                key={tag}
                label={tag}
                selected={selectedTags.includes(tag)}
                onPress={() => handleToggleTag(tag)}
              />
            ))}
          </View>

          <Button
            onPress={handleSaveInfo}
            disabled={!text.trim()}
            style={styles.saveButton}
          >
            Save Info
          </Button>
        </View>

        <View style={styles.searchSection}>
          <View
            style={[
              styles.searchBar,
              {
                backgroundColor: theme.backgroundDefault,
                borderColor: theme.border,
              },
            ]}
          >
            <Feather name="search" size={18} color={theme.textSecondary} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search..."
              placeholderTextColor={theme.textSecondary}
              style={[styles.searchInput, { color: theme.text }]}
            />
            {searchQuery ? (
              <Pressable onPress={() => setSearchQuery("")}>
                <Feather name="x" size={18} color={theme.textSecondary} />
              </Pressable>
            ) : null}
          </View>

          <FlatList
            horizontal
            data={["All", ...TAGS]}
            keyExtractor={(item) => item}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterTagsContainer}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => setFilterTag(item === "All" ? null : item)}
                style={[
                  styles.filterTag,
                  {
                    backgroundColor:
                      (item === "All" && !filterTag) || filterTag === item
                        ? theme.primary
                        : theme.backgroundSecondary,
                  },
                ]}
              >
                <ThemedText
                  type="caption"
                  style={{
                    color:
                      (item === "All" && !filterTag) || filterTag === item
                        ? "#FFFFFF"
                        : theme.text,
                    fontWeight: "500",
                  }}
                >
                  {item}
                </ThemedText>
              </Pressable>
            )}
          />
        </View>

        {filteredInfo.length === 0 ? (
          renderEmptyState()
        ) : (
          <View style={styles.listSection}>
            {filteredInfo.map((item) => (
              <InfoCard
                key={item.id}
                info={item}
                onDelete={() => handleDeleteInfo(item.id)}
              />
            ))}
          </View>
        )}
      </KeyboardAwareScrollViewCompat>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    flexGrow: 1,
  },
  inputSection: {
    marginBottom: Spacing.xl,
  },
  textInput: {
    fontSize: 16,
    minHeight: 80,
    maxHeight: 120,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    textAlignVertical: "top",
    marginBottom: Spacing.xs,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  tagChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  saveButton: {
    marginTop: Spacing.sm,
  },
  searchSection: {
    marginBottom: Spacing.lg,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    height: 44,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: Spacing.sm,
    marginRight: Spacing.sm,
  },
  filterTagsContainer: {
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  filterTag: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  listSection: {
    flex: 1,
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  infoContent: {
    flex: 1,
    marginRight: Spacing.md,
  },
  infoText: {
    marginBottom: Spacing.sm,
  },
  infoMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.xs,
    flex: 1,
    marginRight: Spacing.sm,
  },
  tagBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing["4xl"],
  },
  emptyImage: {
    width: 180,
    height: 180,
    marginBottom: Spacing.xl,
    opacity: 0.8,
  },
});
