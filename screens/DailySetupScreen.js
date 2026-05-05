import { useState, useEffect } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView, StatusBar,
} from "react-native";
import * as Speech from "expo-speech";
import { saveUserProfile } from "../utils/storage";
import { COLORS, FONTS, RADIUS } from "../theme";
 
const TIME_OPTIONS = [
  { id: "fajr",    label: "Morning", sublabel: "after Fajr prayer",   time: "06:00" },
  { id: "dhuhr",   label: "Midday", sublabel: "after Dhuhr prayer",  time: "13:00" },
  { id: "maghrib", label: "Evening", sublabel: "after Maghrib prayer", time: "19:00" },
  { id: "custom",  label: "Custom", sublabel: "I will pick my own time", time: null },
];
 
export default function DailySetupScreen({ navigation, route }) {
  const { rankedGaps, language } = route.params || {};
  const [selected, setSelected] = useState("fajr");
 
  useEffect(() => {
    Speech.speak(
      "Choose when you would like to receive your daily health message. Option 1: Morning, after Fajr prayer. Option 2: Midday, after Dhuhr prayer. Option 3: Evening, after Maghrib prayer. Option 4: Custom time.",
      { language: "en", rate: 0.85 }
    );
    return () => Speech.stop();
  }, []);
 
  function handleSelect(opt) {
    setSelected(opt.id);
    Speech.stop();
    Speech.speak(`${opt.label}. ${opt.sublabel}.`, { language: "en", rate: 0.85 });
  }
 
  async function handleContinue() {
    Speech.stop();
    const chosenTime = TIME_OPTIONS.find((t) => t.id == selected);
    await saveUserProfile({ rankedGaps, language, dailyTime: chosenTime });
    navigation.navigate("Home", { rankedGaps, language, dailyTime: chosenTime });
  }
 
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Your Daily Message</Text>
        <Text style={styles.headerSub}>Pick a quiet moment. Mama Voice will speak to you for about one minute</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.prompt}>When works best for you?</Text>
        <View style={styles.optionsList}>
          {TIME_OPTIONS.map((opt) => {
            const isSelected = selected == opt.id;
            return (
              <TouchableOpacity
                key={opt.id}
                style={[styles.optionBtn, isSelected && styles.optionBtnSelected]}
                onPress={() => handleSelect(opt)}
                activeOpacity={0.75}
              >
                <View style={styles.optionText}>
                  <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>{opt.label}</Text>
                  <Text style={[styles.optionSub, isSelected && styles.optionSubSelected]}>{opt.sublabel}</Text>
                </View>
                <View style={[styles.radio, isSelected && styles.radioSelected]}>
                  {isSelected && <View style={styles.radioDot} />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
        <View style={styles.noteCard}>
          <Text style={styles.noteText}>
            You can change this anytime. Mama Voice will never interrupt you. The message waits until you are ready to listen.
          </Text>
        </View>
        <TouchableOpacity style={styles.continueBtn} onPress={handleContinue} activeOpacity={0.85}>
          <Text style={styles.continueBtnText}>start my plan →</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
 
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: { backgroundColor: COLORS.primary, paddingTop: 24, paddingBottom: 28, paddingHorizontal: 24, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  headerTitle: { fontSize: 22, ...FONTS.medium, color: "#FFF", marginBottom: 4 },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.75)", lineHeight: 20 },
  body: { flex: 1, padding: 24, gap: 16 },
  prompt: { fontSize: 16, ...FONTS.medium, color: COLORS.textDark },
  optionsList: { gap: 10 },
  optionBtn: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.cardBg },
  optionBtnSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  optionText: { gap: 2 },
  optionLabel: { fontSize: 15, ...FONTS.medium, color: COLORS.textDark },
  optionLabelSelected: { color: COLORS.primary },
  optionSub: { fontSize: 12, color: COLORS.textMid },
  optionSubSelected: { color: COLORS.primary },
  radio: { width: 20, height: 20, borderRadius: 999, borderWidth: 1.5, borderColor: COLORS.border, alignItems: "center", justifyContent: "center" },
  radioSelected: { borderColor: COLORS.primary },
  radioDot: { width: 10, height: 10, borderRadius: 999, backgroundColor: COLORS.primary },
  noteCard: { backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.md, padding: 14 },
  noteText: { fontSize: 13, color: COLORS.textDark, lineHeight: 20 },
  continueBtn: { height: 52, borderRadius: RADIUS.full, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center", marginTop: "auto" },
  continueBtnText: { fontSize: 16, ...FONTS.medium, color: "#FFF" },
});
 