// Value of Information calculations
// VOI is computed per gap category based on evidence from the literature including WHO maternal health guidelines

const RISK_MULTIPLIERS = {
  dangerSigns: {
    label: "Danger signs recognition",
    riskDescription: "Women unaware of danger signs are significantly more likely to delay care-seeking",
    relativeRisk: 2.4,   
    outcome: "delayed care-seeking",
    severity: "high",
  },
  nutrition: {
    label: "Nutrition during pregnancy",
    riskDescription: "Poor nutritional knowledge is associated with higher rates of low birth weight",
    relativeRisk: 1.6,
    outcome: "low birth weight risk",
    severity: "medium",
  },
  ancVisits: {
    label: "Antenatal care visits",
    riskDescription: "Women uninformed about ANC schedules attend fewer visits",
    relativeRisk: 1.9,
    outcome: "missed ANC visits",
    severity: "high",
  },
  delivery: {
    label: "Facility delivery",
    riskDescription: "Lack of delivery planning information is linked to non-facility births",
    relativeRisk: 2.1,
    outcome: "non-facility delivery",
    severity: "high",
  },
  postnatal: {
    label: "Postnatal care",
    riskDescription: "Women with poor postnatal knowledge are less likely to seek timely check-ups",
    relativeRisk: 1.5,
    outcome: "missed postnatal check-ups",
    severity: "medium",
  },
};
 

 //Computes a VOI score for a given gap category.
 //Score = (1 - knowledgeScore) * relativeRisk
 //Higher score = higher value of receiving this information.
 
export function computeVOI(category, knowledgeScore) {
  const meta = RISK_MULTIPLIERS[category];
  if (!meta) return null;
 
  const gap = 1 - knowledgeScore;        
  const voiScore = gap * meta.relativeRisk;
 
  return {
    category,
    label: meta.label,
    knowledgeScore,
    gap,
    voiScore: parseFloat(voiScore.toFixed(2)),
    relativeRisk: meta.relativeRisk,
    riskDescription: meta.riskDescription,
    outcome: meta.outcome,
    severity: meta.severity,
  };
}
 
 //Ranks all gap categories by VOI score, highest first.
 //This determines the order in which content is delivered.
 
export function rankGapsByVOI(gapProfile) {
  return Object.entries(gapProfile)
    .map(([category, score]) => computeVOI(category, score))
    .filter(Boolean)
    .sort((a, b) => b.voiScore - a.voiScore);
}
 
 //Returns the top-priority gap — the one the app should address first.
export function getTopPriorityGap(gapProfile) {
  const ranked = rankGapsByVOI(gapProfile);
  return ranked[0] || null;
}
 