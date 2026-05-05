import { useState, useEffect } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView,
  StatusBar, ScrollView, Image,
} from "react-native";
import * as Speech from "expo-speech";
import { COLORS, FONTS, RADIUS } from "../theme";
import { getTodaysContent } from "../data/content";
import { loadDayNumber, saveDayNumber, clearAll, saveUserProfile } from "../utils/storage";
 
const CATEGORY_LABELS = {
  dangerSigns: "Danger Signs", nutrition: "Nutrition",
  ancVisits: "Antenatal Care", delivery: "Delivery Planning", postnatal: "Postnatal Care",
};
 
export default function HomeScreen({ navigation, route }) {
  const { rankedGaps = [], language = "en", dailyTime } = route.params || {};
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [dayNumber, setDayNumber] = useState(0);
  const [updatedGaps, setUpdatedGaps] = useState(rankedGaps);
  const todaysContent = getTodaysContent(updatedGaps, dayNumber);
  const topGap = updatedGaps[0];
 
  useEffect(() => {
    loadDayNumber().then(setDayNumber);
    const timer = setTimeout(() => {
      Speech.speak(
        "Welcome to Mama Voice. Your daily health message is ready. Tap the play button when you are ready to listen.",
        { language: "en", rate: 0.85 }
      );
    }, 600);
    return () => { clearTimeout(timer); Speech.stop(); };
  }, []);
 
  function handlePlay() {
    if (!todaysContent) return;
    if (isPlaying) {
      Speech.stop();
      setIsPlaying(false);
      return;
    }
    setIsPlaying(true);
    setHasPlayed(true);
    Speech.speak(todaysContent.script, {
      language: "en", rate: 0.82,
      onDone: () => {
        setIsPlaying(false);
 
        const improved = updatedGaps.map((gap, i) => {
          if (i === 0) {
            return { ...gap, knowledgeScore: Math.min(gap.knowledgeScore + 0.2, 1)};
          }
          return gap;
        });
        setUpdatedGaps(improved);
 
        const nextDay = dayNumber+1;
        saveDayNumber(nextDay);
        setDayNumber(nextDay);
        saveUserProfile({ rankedGaps: improved, language, dailyTime });
 
        navigation.navigate("Streak", { rankedGaps: improved, language, dailyTime, dayNumber: nextDay });
      },
      onError: () => setIsPlaying(false),
    });
  }
 
  function handleChatbot() {
    Speech.stop();
    navigation.navigate("Chatbot", { rankedGaps: updatedGaps, language });
  }
 
  async function handleReset() {
    await clearAll();
    navigation.replace("Welcome");
  }
 
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
 
        <View style={styles.topRow}>
          <View>
            <Text style={styles.greeting}>Mama Voice</Text>
            <Text style={styles.weekLabel}>Your pregnancy journey</Text>
          </View>
          <Image source={require("../assets/LOGO.png")} style={styles.logo} resizeMode="contain" />
        </View>
 
        {todaysContent && (
          <View style={styles.messageCard}>
            <Text style={styles.messageMeta}>TODAY'S MESSAGE</Text>
            <Text style={styles.messageTitle}>{todaysContent.title}</Text>
            {topGap && (
              <View style={styles.topicTag}>
                <Text style={styles.topicTagText}>{CATEGORY_LABELS[topGap.category]}</Text>
              </View>
            )}
            <TouchableOpacity style={styles.playBtn} onPress={handlePlay} activeOpacity={0.85}>
              <View style={styles.playIcon}>
                <Text style={{ color: "white", fontSize: 18 }}>{isPlaying ? "⏸" : "▶"}</Text>
              </View>
              <Text style={styles.playBtnText}>
                {isPlaying ? "Pause" : hasPlayed ? "Replay" : `Play · ${todaysContent.duration}`}
              </Text>
            </TouchableOpacity>
          </View>
        )}
 
        {updatedGaps.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your knowledge progress</Text>
            {updatedGaps.slice(0, 5).map((gap) => (
              <View key={gap.category} style={styles.focusRow}>
                <Text style={styles.focusLabel}>{CATEGORY_LABELS[gap.category]}</Text>
                <View style={styles.miniTrack}>
                  <View style={[styles.miniFill, { width: `${Math.round(gap.knowledgeScore * 100)}%` }]} />
                </View>
                <Text style={styles.focusScore}>{Math.round(gap.knowledgeScore * 100)}%</Text>
              </View>
            ))}
          </View>
        )}
 
        <TouchableOpacity style={styles.chatCard} onPress={handleChatbot} activeOpacity={0.8}>
          <View>
            <Text style={styles.chatTitle}>Have a question? 💬</Text>
            <Text style={styles.chatSub}>Ask Mama Voice anything about your pregnancy</Text>
          </View>
          <Text style={{ color: COLORS.primary, fontSize: 24 }}>→</Text>
        </TouchableOpacity>
 
        {dailyTime && (
          <Text style={styles.timeNote}>Daily message set for {dailyTime.label} · {dailyTime.sublabel}</Text>
        )}
 
        <TouchableOpacity onPress={handleReset} style={{ padding: 16, alignItems: "center" }}>
          <Text style={{ fontSize: 12, color: COLORS.textLight }}>Reset app (testing only)</Text>
        </TouchableOpacity>
 
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
 
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 24, gap: 16 },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 },
  greeting: { fontSize: 22, ...FONTS.medium, color: COLORS.textDark },
  weekLabel: { fontSize: 13, color: COLORS.textMid, marginTop: 2 },
  logo: { width: 48, height: 48, opacity: 0.6 },
  messageCard: { backgroundColor: COLORS.primary, borderRadius: RADIUS.xl, padding: 20, gap: 10 },
  messageMeta: { fontSize: 11, color: "rgba(255,255,255,0.65)", letterSpacing: 1 },
  messageTitle: { fontSize: 18, ...FONTS.medium, color: "#FFF", lineHeight: 26 },
  topicTag: { alignSelf: "flex-start", backgroundColor: "rgba(255,255,255,0.2)", borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 3 },
  topicTagText: { fontSize: 12, color: "#FFF" },
  playBtn: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: RADIUS.full, paddingVertical: 10, paddingHorizontal: 16, alignSelf: "flex-start", marginTop: 4 },
  playIcon: { width: 36, height: 36, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.25)", alignItems: "center", justifyContent: "center" },
  playBtnText: { fontSize: 14, ...FONTS.medium, color: "#FFF" },
  section: { backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg, padding: 16, borderWidth: 0.5, borderColor: COLORS.border, gap: 10 },
  sectionTitle: { fontSize: 14, ...FONTS.medium, color: COLORS.textDark, marginBottom: 4 },
  focusRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  focusLabel: { width: 110, fontSize: 12, color: COLORS.textDark },
  miniTrack: { flex: 1, height: 6, borderRadius: RADIUS.full, backgroundColor: COLORS.border, overflow: "hidden" },
  miniFill: { height: "100%", backgroundColor: COLORS.primary, borderRadius: RADIUS.full },
  focusScore: { width: 34, fontSize: 12, ...FONTS.medium, color: COLORS.primary, textAlign: "right" },
  chatCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.lg, padding: 16, borderWidth: 1, borderColor: COLORS.border },
  chatTitle: { fontSize: 15, ...FONTS.medium, color: COLORS.primary },
  chatSub: { fontSize: 12, color: COLORS.textMid, marginTop: 2 },
  timeNote: { fontSize: 12, color: COLORS.textLight, textAlign: "center" },
});
 