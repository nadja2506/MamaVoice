// daily audio scripts for Mama Voice
// All content adapted from WHO and Federal Ministry of Health Nigeria
// Questions split into 5 categories
 
export const DAILY_CONTENT = {
  dangerSigns: [
    {
      id: "ds_content_1",
      title: "Recognising Danger Signs",
      script: `Today we talk about danger signs during pregnancy. According to the World Health Organization, there are warning signs that mean you must go to a health facility immediately. These are heavy bleeding from your vagina, a severe headache with blurred vision, high fever, swollen face and hands, your baby not moving for a full day and difficulty breathing. Research in northern Nigeria found that more than half of women did not know these signs. If you feel any of them, do not wait. Go to your nearest clinic right away. Your life and your baby's life depend on it.`,
      duration: "1:25",
    },
    {
      id: "ds_content_2",
      title: "What To Do In An Emergency",
      script: `We have talked about danger signs before. Today we go further and talk about what to do when you see one. The Federal Ministry of Health Nigeria recommends three steps. First, tell someone immediately, your husband, mother or neighbour. Second, go to the nearest health facility right away. Do not wait to see if it gets better. Third, if you cannot walk, ask someone to carry you or find transport. Every minute matters when there is a danger sign. It is always better to go to the clinic and be told everything is fine than to stay at home when something could be wrong.`,
      duration: "1:15",
    },
  ],
  ancVisits: [
    {
      id: "anc_content_1",
      title: "Why Antenatal Visits Matter",
      script: `Today we talk about antenatal care visits. The World Health Organization recommends at least 8 visits during your pregnancy. These visits check your blood pressure, test your blood for anaemia and infections, check your baby's position and growth and give you important medicines including iron tablets and folic acid. Research from Jigawa State in Nigeria found that women who attended ANC visits regularly were far more likely to recognise pregnancy danger signs and deliver safely. If you have not started your visits yet, please go to your nearest health facility this week.`,
      duration: "1:20",
    },
    {
      id: "anc_content_2",
      title: "What Happens At Your Visit",
      script: `At your antenatal visit, the health worker will weigh you and measure your belly to check your baby is growing well. They will check your blood pressure to look for pre-eclampsia, which is a dangerous condition that causes swelling and headaches. They will test your blood for anaemia and give you iron and folic acid tablets. According to the WHO 2016 guidelines, these tablets are essential for your baby's healthy development. They will also listen to your baby's heartbeat and tell you the baby's position. Do not miss these visits and bring your antenatal card every time.`,
      duration: "1:20",
    },
  ],
  nutrition: [
    {
      id: "nt_content_1",
      title: "Eating Well During Pregnancy",
      script: `Today we talk about food during pregnancy. The World Health Organization recommends that pregnant women eat one extra nutritious meal or snack every day compared to before pregnancy. Eat foods rich in iron every day such as beans, lentils, dark green leaves like spinach and liver. These prevent anaemia which makes you very tired and weak and can make birth more dangerous. Eat eggs, fish or meat when you can for protein. Eat fruits and vegetables for vitamins. Drink clean water every day. Take your iron and folic acid tablets from the clinic every single day without missing.`,
      duration: "1:20",
    },
  ],
  delivery: [
    {
      id: "del_content_1",
      title: "Planning For A Safe Birth",
      script: `Today we talk about planning for your baby's birth. The Federal Ministry of Health Nigeria recommends making a birth plan before your due date. First, decide which health facility you will go to and know exactly how to get there. Second, save money now for transport and any costs. Third, pack a bag with clothes for you and your baby, your antenatal card and any medicines you take. Fourth, tell your husband or a family member your plan so they can help when the time comes. Research shows that women who plan their birth in advance are significantly more likely to deliver safely in a health facility.`,
      duration: "1:25",
    },
  ],
  postnatal: [
    {
      id: "pn_content_1",
      title: "Care After Your Baby Is Born",
      script: `Today we talk about care after your baby is born. According to the World Health Organization 2022 postnatal care guidelines, your first check-up after birth should happen within 24 to 48 hours. This checks that you are not bleeding too much and that your baby is feeding well. Breastfeed your baby as soon as possible after birth and for the first 6 months exclusively, no water, no other food, only breast milk. This protects your baby from infections and helps them grow strong. Watch for danger signs after birth including heavy bleeding, high fever or severe pain. If you see any of these, go to the clinic immediately.`,
      duration: "1:25",
    },
  ],
};
 
export function getTodaysContent(rankedGaps, dayNumber = 0) {
  if (!rankedGaps || rankedGaps.length == 0) return null;
  const ordered = [];
  for (const gap of rankedGaps) {
    const items = DAILY_CONTENT[gap.category] || [];
    ordered.push(...items);
  }
  if (ordered.length === 0) return null;
  return ordered[dayNumber % ordered.length];
}
 