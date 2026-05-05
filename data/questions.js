// Quiz questions based on knowledge gaps identified by WHO and Federal Ministry of Health Nigeria

export const QUESTIONS = [

  {
    id: "ds_1",
    category: "dangerSigns",
    difficulty: 1,
    question: "You are pregnant and you start bleeding heavily. What should you do?",
    options: [
      "Go to a health facility immediately",
      "Rest at home and wait",
      "Drink herbal medicine",
      "Tell your husband and decide later",
    ],
    correctIndex: 0,
  },
  {
    id: "ds_2",
    category: "dangerSigns",
    difficulty: 1,
    question: "Which of these is a warning sign that means you must go to a clinic right away?",
    options: [
      "Feeling hungry",
      "Swollen feet and hands with a bad headache",
      "Feeling tired in the afternoon",
      "Having a small backache",
    ],
    correctIndex: 1,
  },
  {
    id: "ds_3",
    category: "dangerSigns",
    difficulty: 2,
    question: "Your baby has not moved for a full day. What does this mean?",
    options: [
      "The baby is sleeping and this is normal",
      "This is a warning sign! Go to a health facility today",
      "It means the baby will be born soon",
      "Nothing to worry about",
    ],
    correctIndex: 1,
  },

  {
    id: "anc_1",
    category: "ancVisits",
    difficulty: 1,
    question: "How many antenatal care visits does the World Health Organization recommend during pregnancy?",
    options: [
      "2 visits",
      "4 visits",
      "8 visits",
      "Only 1 visit at the beginning",
    ],
    correctIndex: 2,
  },
  {
    id: "anc_2",
    category: "ancVisits",
    difficulty: 1,
    question: "When should you go for your first antenatal care visit?",
    options: [
      "In the last 3 months of pregnancy",
      "Only when you feel sick",
      "As soon as you know you are pregnant",
      "After 6 months",
    ],
    correctIndex: 2,
  },

  {
    id: "nt_1",
    category: "nutrition",
    difficulty: 1,
    question: "Why are iron tablets given to pregnant women at the antenatal clinic?",
    options: [
      "To prevent malaria",
      "To prevent anaemia and keep your blood strong",
      "To make the baby grow faster",
      "To reduce morning sickness",
    ],
    correctIndex: 1,
  },
  {
    id: "nt_2",
    category: "nutrition",
    difficulty: 1,
    question: "Why is folic acid given to pregnant women especially in early pregnancy?",
    options: [
      "To help the baby's brain and spine develop properly",
      "To prevent the mother from getting fever",
      "To make labour easier",
      "To help the mother sleep better",
    ],
    correctIndex: 0,
  },

  {
    id: "del_1",
    category: "delivery",
    difficulty: 1,
    question: "Where is the safest place to give birth?",
    options: [
      "At home with a neighbour or traditional birth attendant",
      "At a health facility with a trained health worker",
      "At home alone",
      "Anywhere is equally safe",
    ],
    correctIndex: 1,
  },
  {
    id: "del_2",
    category: "delivery",
    difficulty: 2,
    question: "What should you prepare before your due date arrives?",
    options: [
      "Nothing! Wait until labour starts",
      "Only ask neighbours on the day",
      "Plan transport, save money and pack a bag with your antenatal card",
      "Only buy clothes for the baby",
    ],
    correctIndex: 2,
  },

  {
    id: "pn_1",
    category: "postnatal",
    difficulty: 1,
    question: "When should a mother go for her first check-up after giving birth?",
    options: [
      "After one month",
      "Within 24 to 48 hours of giving birth",
      "Only if she feels sick",
      "After two weeks",
    ],
    correctIndex: 1,
  },
  {
    id: "pn_2",
    category: "postnatal",
    difficulty: 1,
    question: "For how long should a mother breastfeed her baby with only breast milk and nothing else?",
    options: [
      "2 weeks",
      "1 month",
      "3 months",
      "6 months",
    ],
    correctIndex: 3,
  },
];

export function getInitialQuizQuestions() {
  const categories = ["dangerSigns", "nutrition", "ancVisits", "delivery", "postnatal"];
  const selected = [];

  for (const cat of categories) {
    const catQuestions = QUESTIONS.filter(q => q.category == cat);
    selected.push(catQuestions[0], catQuestions[1]);
  }
  return selected;
}

export function scoreQuiz(answers) {
  const gapProfile = {};
  const categories = ["dangerSigns", "nutrition", "ancVisits", "delivery", "postnatal"];

  for (const cat of categories) {
    const catQuestions = QUESTIONS.filter(q => q.category == cat);
    const answered = catQuestions.filter(q => q.id in answers);
    const correct = answered.filter(q => answers[q.id] == q.correctIndex);
    gapProfile[cat] = answered.length > 0 ? correct.length / answered.length : 0;
  }
  return gapProfile;
}