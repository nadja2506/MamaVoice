import { useState, useEffect } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView, StatusBar, Image,
} from "react-native";
import * as Speech from "expo-speech";
import { COLORS, FONTS, RADIUS } from "../theme";
 
const LANGUAGES = [
  { code: "ha", label: "Hausa" },
  { code: "yo", label: "Yoruba" },
  { code: "ig", label: "Igbo" },
  { code: "en", label: "English" },
];
 
const WELCOME_TEXT = "Welcome to Mama Voice, your pregnancy companion. Please choose your language. Option 1: Hausa. Option 2: Yoruba. Option 3: Igbo. Option 4: English.";
 
export default function WelcomeScreen({ navigation }) {
  const [selectedLang, setSelectedLang] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
 
  function speakWelcome() {
    Speech.stop();
    setIsSpeaking(true);
    Speech.speak(WELCOME_TEXT, {
      language: "en",
      rate: 0.8,
      onDone: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  }
 
  useEffect(() => {
    const timer = setTimeout(() => speakWelcome(), 800);
    return () => { clearTimeout(timer); Speech.stop(); };
  }, []);
 
  function handleSelectLang(lang) {
    setSelectedLang(lang.code);
    Speech.stop();
    setIsSpeaking(true);
    Speech.speak(lang.label, {
      language: "en", rate: 0.85,
      onDone: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  }
 
  function handleContinue() {
    if (!selectedLang) {
      Speech.speak("Please choose a language first.", { language: "en" });
      return;
    }
    Speech.stop();
    navigation.navigate("Quiz", { language: selectedLang });
  }
 
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
 
      <View style={styles.header}>
        <Image source={require("../assets/LOGO.png")} style={styles.logo} resizeMode="contain" />
        <Text style={styles.appName}>Mama Voice</Text>
        <Text style={styles.tagline}>Your pregnancy companion</Text>
        <TouchableOpacity style={styles.replayBtn} onPress={speakWelcome}>
          <Text style={styles.replayText}>{isSpeaking ? "🔊 speaking..." : "🔊 tap to hear"}</Text>
        </TouchableOpacity>
      </View>
 
      <View style={styles.body}>
        <Text style={styles.prompt}>Choose Your Language</Text>
 
        <View style={styles.langList}>
          {LANGUAGES.map((lang, i) => {
            const isSelected = selectedLang === lang.code;
            return (
              <TouchableOpacity
                key={lang.code}
                style={[styles.langBtn, isSelected && styles.langBtnSelected]}
                onPress={() => handleSelectLang(lang)}
                activeOpacity={0.7}
              >
                <View style={styles.langNumBadge}>
                  <Text style={styles.langNum}>{i + 1}</Text>
                </View>
                <Text style={[styles.langText, isSelected && styles.langTextSelected]}>
                  {lang.label}
                </Text>
                {isSelected && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
            );
          })}
        </View>
 
        <TouchableOpacity
          style={[styles.continueBtn, !selectedLang && styles.continueBtnDisabled]}
          onPress={handleContinue}
          activeOpacity={0.85}
        >
          <Text style={styles.continueBtnText}>Continue →</Text>
        </TouchableOpacity>
 
        <Text style={styles.footerNote}>Mama Voice is free and your information is private.</Text>
      </View>
    </SafeAreaView>
  );
}
 
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary, paddingTop: 40, paddingBottom: 32,
    paddingHorizontal: 24, alignItems: "center",
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
  },
  logo: { width: 80, height: 80, marginBottom: 8 },
  appName: { fontSize: 30, ...FONTS.medium, color: "#FFF", letterSpacing: 0.5 },
  tagline: { fontSize: 13, color: "rgba(255,255,255,0.75)", marginTop: 4 },
  replayBtn: { marginTop: 12, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: RADIUS.full, paddingHorizontal: 16, paddingVertical: 6 },
  replayText: { fontSize: 13, color: "#FFF" },
  body: { flex: 1, paddingHorizontal: 24, paddingTop: 32 },
  prompt: { fontSize: 18, ...FONTS.medium, color: COLORS.textDark, marginBottom: 24 },
  langList: { gap: 12 },
  langBtn: { height: 60, borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.cardBg, flexDirection: "row", alignItems: "center", paddingHorizontal: 16, gap: 12 },
  langBtnSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  langNumBadge: { width: 28, height: 28, borderRadius: 999, backgroundColor: COLORS.primaryLight, alignItems: "center", justifyContent: "center" },
  langNum: { fontSize: 13, ...FONTS.medium, color: COLORS.primary },
  langText: { flex: 1, fontSize: 17, color: COLORS.textDark },
  langTextSelected: { color: COLORS.primary, ...FONTS.medium },
  checkmark: { fontSize: 18, color: COLORS.primary },
  continueBtn: { marginTop: 28, height: 56, borderRadius: RADIUS.full, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center" },
  continueBtnDisabled: { backgroundColor: COLORS.primaryMid },
  continueBtnText: { fontSize: 17, ...FONTS.medium, color: "#FFF" },
  footerNote: { marginTop: 16, fontSize: 12, color: COLORS.textLight, textAlign: "center" },
});