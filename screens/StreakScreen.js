import { useEffect, useState } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView, StatusBar, Image,
} from "react-native";
import * as Speech from "expo-speech";
import { COLORS, FONTS, RADIUS } from "../theme";
import { loadDayNumber } from "../utils/storage";
 
function getStreakMessage(days) {
  return {
    emoji: "🔥",
    title: `Day ${days} complete!`,
    sub: "Well done. Come back tomorrow for your next message.",
  };
}
 
export default function StreakScreen({ navigation, route }) {
  const { rankedGaps = [], language = "en", dailyTime, dayNumber = 1 } = route.params || {};
  const [streak, setStreak] = useState(dayNumber);
  const msg = getStreakMessage(streak);
 
  useEffect(() => {
    loadDayNumber().then(d => setStreak(d));
    const timer = setTimeout(() => {
      Speech.speak(
        `${msg.title} ${msg.sub} You can ask Mama Voice a question, or come back tomorrow for your next message.`,
        { language: "en", rate: 0.85 }
      );
    }, 600);
    return () => { clearTimeout(timer); Speech.stop(); };
  }, []);
 
  function handleChatbot() {
    Speech.stop();
    navigation.navigate("Chatbot", { rankedGaps, language });
  }
 
  function handleHome() {
    Speech.stop();
    navigation.navigate("Home", { rankedGaps, language, dailyTime });
  }
 
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
 
      <View style={styles.container}>
 
        {/* streak circle */}
        <View style={styles.streakCircle}>
          <Text style={styles.streakEmoji}>{msg.emoji}</Text>
          <Text style={styles.streakNumber}>{streak}</Text>
          <Text style={styles.streakLabel}>{streak === 1 ? "day" : "days"}</Text>
        </View>
 
        <Text style={styles.title}>{msg.title}</Text>
        <Text style={styles.sub}>{msg.sub}</Text>
 
        {/* flame row showing last 7 days */}
        <View style={styles.flameRow}>
          {Array.from({ length: 7 }).map((_, i) => {
            const dayNum = streak - 6 + i;
            const completed = dayNum > 0 && dayNum <= streak;
            return (
              <View key={i} style={styles.flameItem}>
                <Text style={[styles.flame, !completed && styles.flameDim]}>
                  {completed ? "🔥" : "○"}
                </Text>
                <Text style={styles.flameDay}>
                  {dayNum > 0 ? `D${dayNum}` : ""}
                </Text>
              </View>
            );
          })}
        </View>
 
        {/* actions */}
        <TouchableOpacity style={styles.chatBtn} onPress={handleChatbot} activeOpacity={0.85}>
          <Text style={styles.chatBtnText}>💬 Ask Mama Voice a question</Text>
        </TouchableOpacity>
 
        <TouchableOpacity style={styles.homeBtn} onPress={handleHome} activeOpacity={0.85}>
          <Text style={styles.homeBtnText}>← Back to home</Text>
        </TouchableOpacity>
 
      </View>
    </SafeAreaView>
  );
}
 
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 16 },
  streakCircle: {
    width: 140, height: 140, borderRadius: 999,
    backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center",
    marginBottom: 8,
  },
  streakEmoji: { fontSize: 28, marginBottom: 2 },
  streakNumber: { fontSize: 40, ...FONTS.bold, color: "#FFF", lineHeight: 44 },
  streakLabel: { fontSize: 14, color: "rgba(255,255,255,0.8)" },
  title: { fontSize: 24, ...FONTS.medium, color: COLORS.textDark, textAlign: "center" },
  sub: { fontSize: 15, color: COLORS.textMid, textAlign: "center", lineHeight: 22, paddingHorizontal: 16 },
  flameRow: { flexDirection: "row", gap: 8, marginTop: 8 },
  flameItem: { alignItems: "center", gap: 4 },
  flame: { fontSize: 22 },
  flameDim: { opacity: 0.25 },
  flameDay: { fontSize: 9, color: COLORS.textLight },
  chatBtn: {
    width: "100%", height: 52, borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center",
    marginTop: 8,
  },
  chatBtnText: { fontSize: 16, ...FONTS.medium, color: "#FFF" },
  homeBtn: {
    width: "100%", height: 48, borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryLight, alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: COLORS.border,
  },
  homeBtnText: { fontSize: 15, color: COLORS.primary, ...FONTS.medium },
});
 