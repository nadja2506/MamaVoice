import AsyncStorage from "@react-native-async-storage/async-storage";
 
//Saves user profile after quiz
export async function saveUserProfile(profile) {
  try {
    await AsyncStorage.setItem("userProfile", JSON.stringify(profile));
  } catch (e) {
    console.log("save error", e);
  }
}
 
//Loads user profile on app open
export async function loadUserProfile() {
  try {
    const data = await AsyncStorage.getItem("userProfile");
    return data ? JSON.parse(data) : null;
  } catch (e) {
    return null;
  }
}
 
//Saves which day she is on 
export async function saveDayNumber(day) {
  try {
    await AsyncStorage.setItem("dayNumber", String(day));
  } catch (e) {}
}
 
export async function loadDayNumber() {
  try {
    const day = await AsyncStorage.getItem("dayNumber");
    return day ? parseInt(day) : 0;
  } catch (e) {
    return 0;
  }
}
 
//Clears everything
export async function clearAll() {
  try {
    await AsyncStorage.clear();
  } catch (e) {}
}
 