import AsyncStorage from "@react-native-async-storage/async-storage";

export interface Reminder {
  id: string;
  text: string;
  createdAt: number;
  timeframe: "1day" | "1week" | "1month" | "custom";
  customDate?: number;
  intervalHours: number;
  nextNotificationAt: number;
  isActive: boolean;
}

export interface SavedInfo {
  id: string;
  text: string;
  tags: string[];
  createdAt: number;
}

export interface Settings {
  displayName: string;
  notificationSound: boolean;
  dayIntervalHours: number;
  weekIntervalHours: number;
  monthIntervalHours: number;
}

const REMINDERS_KEY = "@reminders";
const SAVED_INFO_KEY = "@saved_info";
const SETTINGS_KEY = "@settings";

const DEFAULT_SETTINGS: Settings = {
  displayName: "You",
  notificationSound: true,
  dayIntervalHours: 3,
  weekIntervalHours: 6,
  monthIntervalHours: 18,
};

export const getReminders = async (): Promise<Reminder[]> => {
  try {
    const data = await AsyncStorage.getItem(REMINDERS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveReminder = async (reminder: Reminder): Promise<void> => {
  try {
    const reminders = await getReminders();
    reminders.unshift(reminder);
    await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
  } catch (error) {
    console.error("Failed to save reminder:", error);
  }
};

export const updateReminder = async (reminder: Reminder): Promise<void> => {
  try {
    const reminders = await getReminders();
    const index = reminders.findIndex((r) => r.id === reminder.id);
    if (index !== -1) {
      reminders[index] = reminder;
      await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
    }
  } catch (error) {
    console.error("Failed to update reminder:", error);
  }
};

export const deleteReminder = async (id: string): Promise<void> => {
  try {
    const reminders = await getReminders();
    const filtered = reminders.filter((r) => r.id !== id);
    await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error("Failed to delete reminder:", error);
  }
};

export const getSavedInfo = async (): Promise<SavedInfo[]> => {
  try {
    const data = await AsyncStorage.getItem(SAVED_INFO_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveInfo = async (info: SavedInfo): Promise<void> => {
  try {
    const savedInfo = await getSavedInfo();
    savedInfo.unshift(info);
    await AsyncStorage.setItem(SAVED_INFO_KEY, JSON.stringify(savedInfo));
  } catch (error) {
    console.error("Failed to save info:", error);
  }
};

export const deleteInfo = async (id: string): Promise<void> => {
  try {
    const savedInfo = await getSavedInfo();
    const filtered = savedInfo.filter((i) => i.id !== id);
    await AsyncStorage.setItem(SAVED_INFO_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error("Failed to delete info:", error);
  }
};

export const getSettings = async (): Promise<Settings> => {
  try {
    const data = await AsyncStorage.getItem(SETTINGS_KEY);
    return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = async (settings: Partial<Settings>): Promise<void> => {
  try {
    const current = await getSettings();
    await AsyncStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ ...current, ...settings })
    );
  } catch (error) {
    console.error("Failed to save settings:", error);
  }
};

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const getIntervalForTimeframe = (
  timeframe: "1day" | "1week" | "1month",
  settings: Settings
): number => {
  switch (timeframe) {
    case "1day":
      return settings.dayIntervalHours;
    case "1week":
      return settings.weekIntervalHours;
    case "1month":
      return settings.monthIntervalHours;
    default:
      return settings.dayIntervalHours;
  }
};

export const getEndDateForTimeframe = (
  timeframe: "1day" | "1week" | "1month"
): number => {
  const now = Date.now();
  switch (timeframe) {
    case "1day":
      return now + 24 * 60 * 60 * 1000;
    case "1week":
      return now + 7 * 24 * 60 * 60 * 1000;
    case "1month":
      return now + 30 * 24 * 60 * 60 * 1000;
    default:
      return now + 24 * 60 * 60 * 1000;
  }
};
