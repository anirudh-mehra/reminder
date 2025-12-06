import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import type { Reminder } from "./storage";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const requestNotificationPermission = async (): Promise<boolean> => {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === "granted";
};

export const scheduleReminderNotification = async (
  reminder: Reminder
): Promise<string | null> => {
  try {
    const now = Date.now();
    const trigger = new Date(reminder.nextNotificationAt);
    
    if (trigger.getTime() <= now) {
      trigger.setTime(now + 60 * 1000);
    }

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Reminder",
        body: reminder.text,
        data: { reminderId: reminder.id },
        sound: true,
      },
      trigger: Platform.OS === "web" ? null : trigger,
    });

    return id;
  } catch (error) {
    console.error("Failed to schedule notification:", error);
    return null;
  }
};

export const cancelNotification = async (notificationId: string): Promise<void> => {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.error("Failed to cancel notification:", error);
  }
};

export const cancelAllNotifications = async (): Promise<void> => {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.error("Failed to cancel all notifications:", error);
  }
};
