import { useState, useEffect, useRef } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView,
  StatusBar, ScrollView, ActivityIndicator,
} from "react-native";
import * as Speech from "expo-speech";
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from "expo-speech-recognition";
import { COLORS, FONTS, RADIUS } from "../theme";
 
const CATEGORY_LABELS = {
  dangerSigns: "Danger Signs", nutrition: "Nutrition",
  ancVisits: "Antenatal Care", delivery: "Delivery Planning", postnatal: "Postnatal Care",
};
 
const DANGER_KEYWORDS = [
  "go to", "clinic", "hospital", "facility", "immediately", "urgent", "emergency", "danger"
];
 
function isDangerResponse(text) {
  return DANGER_KEYWORDS.some(k => text.toLowerCase().includes(k));
}
 
function buildSystemPrompt(rankedGaps) {
  const gapSummary = rankedGaps
    .map((g) => `${CATEGORY_LABELS[g.category]}: ${Math.round(g.knowledgeScore * 100)}% knowledge`)
    .join(", ");
  return `You are Mama Voice, a warm maternal health companion for pregnant women in rural northern Nigeria.
The woman's knowledge profile: ${gapSummary || "unknown"}.
Rules:
- Answer only pregnancy, danger signs, nutrition, antenatal care, delivery, postnatal topics
- Keep answers to 2-3 sentences maximum, simple and clear
- If she describes a danger sign (heavy bleeding, severe headache, blurred vision, fever, baby not moving, difficulty breathing, swollen face or hands) tell her to go to a health facility immediately
- Be warm and encouraging, never make her feel bad
- Do not diagnose or prescribe medicine`;
}
 
async function askClaude(messages, systemPrompt, apiKey) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 150,
      system: systemPrompt,
      messages,
    }),
  });
  const data = await response.json();
  if (data.error) throw new Error(data.error.message);
  return data.content[0].text;
}
 
export default function ChatbotScreen({ navigation, route }) {
  const { rankedGaps = [], language = "en" } = route.params || {};
  const systemPrompt = buildSystemPrompt(rankedGaps);
 
  const API_KEY = "MY_ANTHROPIC_API_KEY";
 
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hello! I am Mama Voice. Tap the microphone and speak your question. I am here to help you." },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const scrollRef = useRef(null);
 
  useSpeechRecognitionEvent("result", (event) => {
    const text = event.results[0]?.transcript;
    if (text) {
      setTranscript(text);
      setIsListening(false);
      sendMessage(text);
    }
  });
 
  useSpeechRecognitionEvent("end", () => {
    setIsListening(false);
  });
 
  useSpeechRecognitionEvent("error", (event) => {
    setIsListening(false);
    Speech.speak("Sorry, I could not hear you. Please try again.", { language: "en" });
  });
 
  useEffect(() => {
    const timer = setTimeout(() => {
      Speech.speak(
        "Hello, I am Mama Voice. Tap the microphone button and speak your question. I am here to help you.",
        { language: "en", rate: 0.85 }
      );
    }, 500);
    return () => { clearTimeout(timer); Speech.stop(); };
  }, []);
 
  async function startListening() {
    try {
      Speech.stop();
      setIsListening(true);
      setTranscript("");
 
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) {
        setIsListening(false);
        Speech.speak("Microphone permission is needed to use voice input.", { language: "en" });
        return;
      }
 
      ExpoSpeechRecognitionModule.start({
        lang: "en-US",
        interimResults: false,
        maxAlternatives: 1,
      });
    } catch (error) {
      setIsListening(false);
      Speech.speak("Sorry, voice input is not available. Please try again.", { language: "en" });
    }
  }
 
  async function sendMessage(text) {
    if (!text.trim() || isLoading) return;
    Speech.stop();
 
    const userMessage = { role: "user", content: text };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);
    setTranscript("");
 
    try {
      const reply = await askClaude(
        updatedMessages.map(m => ({ role: m.role, content: m.content })),
        systemPrompt,
        API_KEY
      );
      const assistantMessage = {
        role: "assistant",
        content: reply,
        isDanger: isDangerResponse(reply)
      };
      setMessages(prev => [...prev, assistantMessage]);
      Speech.speak(reply, { language: "en", rate: 0.85 });
    } catch (err) {
      const errorMsg = "I could not connect right now. Please try again.";
      setMessages(prev => [...prev, { role: "assistant", content: errorMsg }]);
      Speech.speak(errorMsg, { language: "en" });
    } finally {
      setIsLoading(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }
 
  function handleReplay(text) {
    Speech.stop();
    Speech.speak(text, { language: "en", rate: 0.85 });
  }
 
  function handleBack() {
    Speech.stop();
    navigation.goBack();
  }
 
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
 
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ask Mama Voice</Text>
        <View style={{ width: 60 }} />
      </View>
 
      <ScrollView
        ref={scrollRef}
        style={styles.messageList}
        contentContainerStyle={styles.messageContent}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        {messages.map((msg, i) => (
          <View key={i}>
            <TouchableOpacity
              onPress={() => msg.role == "assistant" && handleReplay(msg.content)}
              activeOpacity={msg.role == "assistant" ? 0.7 : 1}
              style={[styles.bubble, msg.role == "user" ? styles.userBubble : styles.assistantBubble]}
            >
              <Text style={[styles.bubbleText, msg.role == "user" ? styles.userText : styles.assistantText]}>
                {msg.content}
              </Text>
              {msg.role == "assistant" && (
                <Text style={styles.tapHint}>🔊 tap to hear again</Text>
              )}
            </TouchableOpacity>
 
            {msg.isDanger && (
              <View style={styles.dangerCard}>
                <Text style={styles.dangerEmoji}>🚨</Text>
                <Text style={styles.dangerText}>Go to your nearest health facility now</Text>
              </View>
            )}
          </View>
        ))}
 
        {isLoading && (
          <View style={[styles.bubble, styles.assistantBubble]}>
            <ActivityIndicator size="small" color={COLORS.primary} />
          </View>
        )}
      </ScrollView>
 
      {transcript !== "" && (
        <View style={styles.transcriptBar}>
          <Text style={styles.transcriptText}>"{transcript}"</Text>
        </View>
      )}
 
      <View style={styles.bottomBar}>
        <Text style={styles.micHint}>
          {isListening ? "Listening... speak now" : "Tap the microphone to ask a question"}
        </Text>
        <TouchableOpacity
          style={[styles.micBtn, isListening && styles.micBtnActive]}
          onPress={startListening}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          <Text style={styles.micIcon}>{isListening ? "🎙️" : "🎤"}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
 
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary, paddingTop: 16, paddingBottom: 16,
    paddingHorizontal: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between",
  },
  backBtn: { paddingVertical: 4, paddingHorizontal: 4 },
  backText: { fontSize: 15, color: "#FFF", ...FONTS.medium },
  headerTitle: { fontSize: 16, ...FONTS.medium, color: "#FFF" },
  messageList: { flex: 1 },
  messageContent: { padding: 16, gap: 10 },
  bubble: { maxWidth: "82%", borderRadius: 16, padding: 12 },
  userBubble: { alignSelf: "flex-end", backgroundColor: COLORS.primary, borderBottomRightRadius: 4 },
  assistantBubble: {
    alignSelf: "flex-start", backgroundColor: COLORS.cardBg,
    borderWidth: 0.5, borderColor: COLORS.border, borderBottomLeftRadius: 4,
  },
  bubbleText: { fontSize: 14, lineHeight: 22 },
  userText: { color: "#FFF" },
  assistantText: { color: COLORS.textDark },
  tapHint: { fontSize: 10, color: COLORS.textLight, marginTop: 4 },
  dangerCard: {
    flexDirection: "row", alignItems: "center", gap: 8,
    backgroundColor: "#FDECEA", borderRadius: RADIUS.md,
    padding: 12, marginTop: 6, borderWidth: 1, borderColor: "#F44336",
    alignSelf: "flex-start", maxWidth: "82%",
  },
  dangerEmoji: { fontSize: 20 },
  dangerText: { fontSize: 13, ...FONTS.medium, color: "#C62828", flex: 1 },
  transcriptBar: {
    backgroundColor: COLORS.primaryLight, padding: 10,
    marginHorizontal: 16, borderRadius: RADIUS.md, marginBottom: 4,
  },
  transcriptText: { fontSize: 13, color: COLORS.primary, fontStyle: "italic" },
  bottomBar: {
    padding: 16, alignItems: "center", gap: 8,
    borderTopWidth: 0.5, borderTopColor: COLORS.border, backgroundColor: COLORS.cardBg,
  },
  micHint: { fontSize: 13, color: COLORS.textMid },
  micBtn: {
    width: 72, height: 72, borderRadius: 999,
    backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center",
  },
  micBtnActive: { backgroundColor: COLORS.alert },
  micIcon: { fontSize: 32 },
});
 