import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, StatusBar,
} from "react-native";
import * as Speech from "expo-speech";
import { COLORS, FONTS, RADIUS } from "../theme";
import { rankGapsByVOI } from "../utils/voi";
 
const CATEGORY_LABELS = {
  dangerSigns: "Danger Signs",
  nutrition: "Nutrition",
  ancVisits: "Antenatal Care",
  delivery: "Delivery Planning",
  postnatal: "Postnatal Care",
};
 
function GapBar({ item }) {
  const fillPercent = Math.round(item.knowledgeScore * 100);
  return (
    <View style={styles.gapRow}>
      <Text style={styles.gapLabel}>{CATEGORY_LABELS[item.category]}</Text>
      <View style={styles.gapTrack}>
        <View style={[styles.gapFill, { width: `${fillPercent}%` }]} />
      </View>
      <Text style={styles.gapPercent}>{fillPercent}%</Text>
    </View>
  );
}
 
function VOICard({ item }) {
  if (!item) return null;
  return (
    <View style={styles.voiCard}>
      <Text style={styles.voiTitle}>Your most urgent gap</Text>
      <Text style={styles.voiCategory}>{CATEGORY_LABELS[item.category]}</Text>
      <Text style={styles.voiRisk}>{item.riskDescription}</Text>
      <View style={styles.voiStatRow}>
        <Text style={styles.voiStat}>{item.relativeRisk}x</Text>
        <Text style={styles.voiStatLabel}>more likely to experience {item.outcome}</Text>
      </View>
    </View>
  );
}
 
export default function GapResultsScreen({ navigation, route }) {
  const { gapProfile, language } = route.params || {};
  const rankedGaps = rankGapsByVOI(gapProfile || {});
 
  const lowestScore = rankedGaps.length > 0 ? rankedGaps[0].knowledgeScore : 0;
  const topGaps = rankedGaps.filter(g => g.knowledgeScore == lowestScore);
  const topGap = rankedGaps[0];
 
  const topNames = topGaps.map(g => CATEGORY_LABELS[g.category]).join(" and ");
  const summary = topGap
    ? `Your knowledge assessment is complete. Your biggest gap is ${topNames}. ${topGap.riskDescription}. We will start your daily messages here to keep you and your baby safe.`
    : "Your knowledge assessment is complete. We will now set up your daily messages.";
 
  function handleSpeak() {
    Speech.stop();
    Speech.speak(summary, { language: "en", rate: 0.85 });
  }
 
  function handleStart() {
    Speech.stop();
    navigation.navigate("DailySetup", { rankedGaps, language });
  }
 
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Your Knowledge Map</Text>
        <Text style={styles.headerSub}>Based on your answers, here is what we found</Text>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
 
        <TouchableOpacity style={styles.replayBtn} onPress={handleSpeak} activeOpacity={0.8}>
          <Text style={styles.replayText}>🔊 Tap here to hear your results</Text>
        </TouchableOpacity>
 
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Knowledge by topic</Text>
          <Text style={styles.cardSub}>Higher % means you already know more about that topic</Text>
          {rankedGaps.map((item) => <GapBar key={item.category} item={item} />)}
        </View>
 
        <VOICard item={topGap} />
 
        <View style={styles.nextCard}>
          <Text style={styles.nextTitle}>What happens next</Text>
          <Text style={styles.nextText}>
            Every day Mama Voice will send you a short audio message starting with your most important gap. You choose when it arrives.
          </Text>
        </View>
 
        <TouchableOpacity style={styles.startBtn} onPress={handleStart} activeOpacity={0.85}>
          <Text style={styles.startBtnText}>set up my daily message →</Text>
        </TouchableOpacity>
 
        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
 
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.primary, paddingTop: 24, paddingBottom: 28, paddingHorizontal: 24, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  headerTitle: { fontSize: 22, ...FONTS.medium, color: "#FFF", marginBottom: 4 },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.75)" },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, gap: 16 },
  replayBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.full, paddingVertical: 14, paddingHorizontal: 28, alignSelf: "center" },
  replayText: { fontSize: 15, color: "#FFF", ...FONTS.medium },
  card: { backgroundColor: COLORS.cardBg, borderRadius: RADIUS.lg, padding: 16, borderWidth: 0.5, borderColor: COLORS.border, gap: 10 },
  cardTitle: { fontSize: 15, ...FONTS.medium, color: COLORS.textDark },
  cardSub: { fontSize: 12, color: COLORS.textMid, marginBottom: 4 },
  gapRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  gapLabel: { width: 100, fontSize: 12, color: COLORS.textDark },
  gapTrack: { flex: 1, height: 8, borderRadius: RADIUS.full, backgroundColor: COLORS.border, overflow: "hidden" },
  gapFill: { height: "100%", backgroundColor: COLORS.primary, borderRadius: RADIUS.full },
  gapPercent: { width: 34, fontSize: 12, ...FONTS.medium, textAlign: "right", color: COLORS.primary },
  voiCard: { backgroundColor: COLORS.alertLight, borderRadius: RADIUS.lg, padding: 16, borderWidth: 1, borderColor: COLORS.primaryMid, gap: 6 },
  voiTitle: { fontSize: 12, color: COLORS.textMid, textTransform: "uppercase", letterSpacing: 0.6 },
  voiCategory: { fontSize: 18, ...FONTS.medium, color: COLORS.alert },
  voiRisk: { fontSize: 13, color: COLORS.textDark, lineHeight: 20 },
  voiStatRow: { flexDirection: "row", alignItems: "baseline", gap: 6, marginTop: 4 },
  voiStat: { fontSize: 28, ...FONTS.bold, color: COLORS.alert },
  voiStatLabel: { fontSize: 13, color: COLORS.textMid, flex: 1, lineHeight: 18 },
  nextCard: { backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.lg, padding: 16, gap: 6 },
  nextTitle: { fontSize: 14, ...FONTS.medium, color: COLORS.primary },
  nextText: { fontSize: 13, color: COLORS.textDark, lineHeight: 20 },
  startBtn: { height: 52, borderRadius: RADIUS.full, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center", marginTop: 4 },
  startBtnText: { fontSize: 16, ...FONTS.medium, color: "#FFF" },
});
 