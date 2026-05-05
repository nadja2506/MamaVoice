import { useState, useEffect } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView, StatusBar,
} from "react-native";
import * as Speech from "expo-speech";
import { COLORS, FONTS, RADIUS } from "../theme";
import { getInitialQuizQuestions, scoreQuiz } from "../data/questions";
 
const CATEGORY_LABELS = {
  dangerSigns: "Danger Signs",
  nutrition: "Nutrition",
  ancVisits: "Antenatal Care",
  delivery: "Delivery Planning",
  postnatal: "Postnatal Care",
};
 
export default function QuizScreen({ navigation, route }) {
  const { language } = route.params || { language: "en" };
  const questions = getInitialQuizQuestions();
 
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [selectedOption, setSelectedOption] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
 
  const progress = (currentIndex / questions.length) * 100;
  const question = questions[currentIndex];
 
  useEffect(() => {
    const timer = setTimeout(() => speakQuestion(question), 400);
    return () => { clearTimeout(timer); Speech.stop(); };
  }, [currentIndex]);
 
  function speakQuestion(q) {
    Speech.stop();
    const fullText = `${q.question}. Option 1: ${q.options[0]}. Option 2: ${q.options[1]}. Option 3: ${q.options[2]}. Option 4: ${q.options[3]}.`;
    setIsSpeaking(true);
    Speech.speak(fullText, {
      language: "en", rate: 0.85,
      onDone: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  }
 
  function handleAnswer(optionIndex) {
    if (showFeedback) return;
    Speech.stop();
 
    setSelectedOption(optionIndex);
    setShowFeedback(true);
 
    const newAnswers = { ...answers, [question.id]: optionIndex };
    setAnswers(newAnswers);
 
    const isCorrect = optionIndex === question.correctIndex;
    Speech.speak(isCorrect ? "Correct!" : "Not quite.", { language: "en", rate: 0.9 });
 
    setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex((i) => i + 1);
        setSelectedOption(null);
        setShowFeedback(false);
      } else {
        const gapProfile = scoreQuiz(newAnswers);
        navigation.navigate("GapResults", { gapProfile, language });
      }
    }, 1800);
  }
 
  function getOptionStyle(index) {
    if (!showFeedback) return styles.optionBtn;
    if (index == question.correctIndex) return [styles.optionBtn, styles.optionCorrect];
    if (index == selectedOption && index !== question.correctIndex) return [styles.optionBtn, styles.optionWrong];
    return [styles.optionBtn, styles.optionDimmed];
  }
 
  function getOptionTextStyle(index) {
    if (!showFeedback) return styles.optionText;
    if (index == question.correctIndex) return [styles.optionText, styles.optionTextCorrect];
    if (index == selectedOption && index !== question.correctIndex) return [styles.optionText, styles.optionTextWrong];
    return [styles.optionText, styles.optionTextDimmed];
  }
 
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
 
      <View style={styles.topBar}>
        <View style={styles.metaRow}>
          <Text style={styles.categoryLabel}>{CATEGORY_LABELS[question.category]}</Text>
          <Text style={styles.questionCount}>{currentIndex + 1} / {questions.length}</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>
 
      <View style={styles.questionCard}>
        <Text style={styles.questionText}>{question.question}</Text>
      </View>
 
      <View style={styles.micSection}>
        <TouchableOpacity
          style={[styles.micBtn, isSpeaking && styles.micBtnActive]}
          onPress={() => speakQuestion(question)}
          activeOpacity={0.8}
        >
          <Text style={{ color: "white", fontSize: 22 }}>🔊</Text>
        </TouchableOpacity>
        <Text style={styles.micHint}>{isSpeaking ? "reading question..." : "tap to hear again"}</Text>
      </View>
 
      <View style={styles.optionsGrid}>
        {question.options.map((option, index) => (
          <TouchableOpacity
            key={index}
            style={getOptionStyle(index)}
            onPress={() => handleAnswer(index)}
            activeOpacity={0.75}
            disabled={showFeedback}
          >
            <Text style={getOptionTextStyle(index)}>{option}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}
 
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background, paddingHorizontal: 20 },
  topBar: { paddingTop: 16, marginBottom: 20 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  categoryLabel: { fontSize: 13, ...FONTS.medium, color: COLORS.primary, textTransform: "uppercase", letterSpacing: 0.8 },
  questionCount: { fontSize: 13, color: COLORS.textMid },
  progressTrack: { height: 6, borderRadius: RADIUS.full, backgroundColor: COLORS.border, overflow: "hidden" },
  progressFill: { height: "100%", backgroundColor: COLORS.primary, borderRadius: RADIUS.full },
  questionCard: { backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.lg, padding: 20, marginBottom: 24, minHeight: 90, justifyContent: "center" },
  questionText: { fontSize: 16, ...FONTS.medium, color: COLORS.textDark, lineHeight: 24, textAlign: "center" },
  micSection: { alignItems: "center", marginBottom: 20, gap: 8 },
  micBtn: { width: 60, height: 60, borderRadius: 999, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center" },
  micBtnActive: { backgroundColor: COLORS.primaryMid },
  micHint: { fontSize: 12, color: COLORS.textMid },
  optionsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  optionBtn: { width: "47.5%", minHeight: 56, borderRadius: RADIUS.md, backgroundColor: COLORS.cardBg, borderWidth: 1, borderColor: COLORS.border, alignItems: "center", justifyContent: "center", padding: 10 },
  optionCorrect: { backgroundColor: "#E8F5EE", borderColor: "#2D8B5A" },
  optionWrong: { backgroundColor: "#FDECEA", borderColor: "#C0392B" },
  optionDimmed: { opacity: 0.45 },
  optionText: { fontSize: 14, color: COLORS.textDark, textAlign: "center", lineHeight: 20 },
  optionTextCorrect: { color: "#2D8B5A", ...FONTS.medium },
  optionTextWrong: { color: "#C0392B", ...FONTS.medium },
  optionTextDimmed: { color: COLORS.textLight },
});
 