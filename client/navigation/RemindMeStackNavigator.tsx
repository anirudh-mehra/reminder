import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import RemindMeScreen from "@/screens/RemindMeScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { HeaderTitle } from "@/components/HeaderTitle";
import { HeaderButton } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

export type RemindMeStackParamList = {
  RemindMe: undefined;
};

const Stack = createNativeStackNavigator<RemindMeStackParamList>();

export default function RemindMeStackNavigator() {
  const screenOptions = useScreenOptions();
  const { theme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="RemindMe"
        component={RemindMeScreen}
        options={{
          headerTitle: () => <HeaderTitle />,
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
