import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import InfoSaveScreen from "@/screens/InfoSaveScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { HeaderButton } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

export type InfoSaveStackParamList = {
  InfoSave: undefined;
};

const Stack = createNativeStackNavigator<InfoSaveStackParamList>();

export default function InfoSaveStackNavigator() {
  const screenOptions = useScreenOptions();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="InfoSave"
        component={InfoSaveScreen}
        options={{
          headerTitle: "Info Save",
          headerRight: () => (
            <HeaderButton
              onPress={() => navigation.navigate("Settings")}
              pressColor="transparent"
              pressOpacity={0.7}
            >
              <Feather name="settings" size={22} color={theme.text} />
            </HeaderButton>
          ),
        }}
      />
    </Stack.Navigator>
  );
}
