import { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import WelcomeScreen from "./screens/WelcomeScreen";
import QuizScreen from "./screens/QuizScreen";
import GapResultsScreen from "./screens/GapResultsScreen";
import DailySetupScreen from "./screens/DailySetupScreen";
import HomeScreen from "./screens/HomeScreen";
import StreakScreen from "./screens/StreakScreen";
import ChatbotScreen from "./screens/ChatbotScreen";
import { loadUserProfile } from "./utils/storage";
import { COLORS } from "./theme";
 
const Stack = createNativeStackNavigator();
 
export default function App() {
  const [initialRoute, setInitialRoute] = useState(null);
  const [savedParams, setSavedParams] = useState(null);
 
  useEffect(() => {
    async function checkProfile() {
      const profile = await loadUserProfile();
      if (profile) {
        setSavedParams(profile);
        setInitialRoute("Home");
      } else {
        setInitialRoute("Welcome");
      }
    }
    checkProfile();
  }, []);
 
  if (!initialRoute) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }
 
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Quiz" component={QuizScreen} />
        <Stack.Screen name="GapResults" component={GapResultsScreen} />
        <Stack.Screen name="DailySetup" component={DailySetupScreen} />
        <Stack.Screen name="Home" component={HomeScreen} initialParams={savedParams || {}} />
        <Stack.Screen name="Streak" component={StreakScreen} />
        <Stack.Screen name="Chatbot" component={ChatbotScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
 