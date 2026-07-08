// Internationalization and Localization Dictionary for SmartHealth
export const LANGS = [
  { native: "English", en: "English", code: "en" },
  { native: "हिन्दी", en: "Hindi", code: "hi" },
  { native: "ગુજરાતી", en: "Gujarati", code: "gu" },
  { native: "मराठी", en: "Marathi", code: "mr" },
];

export type LangCode = "en" | "hi" | "gu" | "mr";

const translations: Record<string, Record<LangCode, string>> = {
  // Navigation & General
  Overview: {
    en: "Overview",
    hi: "अवलोकन",
    gu: "અવલોકન",
    mr: "आढावा",
  },
  Clinical: {
    en: "Clinical",
    hi: "नैदानिक",
    gu: "ક્લિનિકલ",
    mr: "वैद्यकीय",
  },
  "AI & Emergency": {
    en: "AI & Emergency",
    hi: "एआई और आपातकालीन",
    gu: "AI અને કટોકટી",
    mr: "एआय आणि आपत्कालीन",
  },
  Insights: {
    en: "Insights",
    hi: "अन्तर्दृष्टि",
    gu: "આંતરદૃષ્ટિ",
    mr: "अंतर्दृष्टी",
  },
  System: {
    en: "System",
    hi: "प्रणाली",
    gu: "સિસ્ટમ",
    mr: "प्रणाली",
  },
  Dashboard: {
    en: "Dashboard",
    hi: "डैशबोर्ड",
    gu: "ડેશબોર્ડ",
    mr: "नियंत्रण फलक",
  },
  "Health Centres": {
    en: "Health Centres",
    hi: "स्वास्थ्य केंद्र",
    gu: "આરોગ્ય કેન્દ્રો",
    mr: "आरोग्य केंद्र",
  },
  "Medicine Inventory": {
    en: "Medicine Inventory",
    hi: "दवा सूची",
    gu: "દવા ઇન્વેન્ટરી",
    mr: "औषध साठा",
  },
  "AI Forecasting": {
    en: "AI Forecasting",
    hi: "एआई पूर्वानुमान",
    gu: "AI પૂર્વાનુમાન",
    mr: "एआय अंदाज",
  },
  Redistribution: {
    en: "Redistribution",
    hi: "पुनर्वितरण",
    gu: "પુનઃવિતરણ",
    mr: "पुनर्वितरण",
  },
  "Bed Management": {
    en: "Bed Management",
    hi: "बिस्तर प्रबंधन",
    gu: "બેડ મેનેજમેન્ટ",
    mr: "बेड व्यवस्थापन",
  },
  Patients: {
    en: "Patients",
    hi: "मरीज़",
    gu: "દર્દીઓ",
    mr: "रुग्ण",
  },
  "Doctor Attendance": {
    en: "Doctor Attendance",
    hi: "डॉक्टर उपस्थिति",
    gu: "ડોક્ટર હાજરી",
    mr: "डॉक्टर उपस्थिती",
  },
  "Patient Footfall": {
    en: "Patient Footfall",
    hi: "मरीज़ आगमन",
    gu: "દર્દીઓની સંખ્યા",
    mr: "रुग्ण संख्या",
  },
  Laboratory: {
    en: "Laboratory",
    hi: "प्रयोगशाला",
    gu: "પ્રયોગશાળા",
    mr: "प्रयोगशाळा",
  },
  Appointments: {
    en: "Appointments",
    hi: "नियुक्तियाँ",
    gu: "નિમણૂકો",
    mr: "अपॉइंटमेंट",
  },
  "Voice AI": {
    en: "Voice AI",
    hi: "आवाज एआई",
    gu: "વોઇસ AI",
    mr: "व्हॉइस एआय",
  },
  "AI Assistant": {
    en: "AI Assistant",
    hi: "एआई सहायक",
    gu: "AI મદદગાર",
    mr: "एआय सहाय्यक",
  },
  "Emergency SOS": {
    en: "Emergency SOS",
    hi: "आपातकालीन एसओएस",
    gu: "કટોકટી SOS",
    mr: "आणीबाणी एसओएस",
  },
  Complaints: {
    en: "Complaints",
    hi: "शिकायतें",
    gu: "ફરિયાદો",
    mr: "तक्रारी",
  },
  Alerts: {
    en: "Alerts",
    hi: "अलर्ट",
    gu: "ચેતવણીઓ",
    mr: "इशारे",
  },
  Reports: {
    en: "Reports",
    hi: "रिपोर्ट्स",
    gu: "અહેવાલો",
    mr: "अहवाल",
  },
  "Maps & GIS": {
    en: "Maps & GIS",
    hi: "नक्शे और जीआईएस",
    gu: "નકશા અને GIS",
    mr: "नकाशे आणि जीआयएस",
  },
  Analytics: {
    en: "Analytics",
    hi: "विश्लेषण",
    gu: "વિશ્લેષણ",
    mr: "विश्लेषण",
  },
  "Admin Panel": {
    en: "Admin Panel",
    hi: "प्रशासक पैनल",
    gu: "એડમિન પેનલ",
    mr: "प्रशासक पॅनेल",
  },
  "Offline Sync": {
    en: "Offline Sync",
    hi: "ऑफ़लाइन सिंक",
    gu: "ઓફલાઇન સમન્વયન",
    mr: "ऑफलाइन सिंक",
  },
  Settings: {
    en: "Settings",
    hi: "सेटिंग्स",
    gu: "સેટિંગ્સ",
    mr: "सेटिंग्ज",
  },
  Profile: {
    en: "Profile",
    hi: "प्रोफ़ाइल",
    gu: "પ્રોફાઇલ",
    mr: "प्रोफाइल",
  },

  // Roles Name
  "Super Admin": {
    en: "Super Admin",
    hi: "सुपर एडमिन",
    gu: "સુપર એડમિન",
    mr: "सुपर ॲडमिन",
  },
  "District Admin": {
    en: "District Admin",
    hi: "जिला प्रशासक",
    gu: "જિલ્લા એડમિન",
    mr: "जिल्हा ॲडमिन",
  },
  "Hospital Admin": {
    en: "Hospital Admin",
    hi: "अस्पताल प्रशासक",
    gu: "હોસ્પિટલ એડમિન",
    mr: "रुग्णालय ॲडमिन",
  },
  Doctor: {
    en: "Doctor",
    hi: "चिकित्सक",
    gu: "ડોક્ટર",
    mr: "डॉक्टर",
  },
  Nurse: {
    en: "Nurse",
    hi: "परिचारिका",
    gu: "નર્સ",
    mr: "परिचारिका",
  },
  Pharmacist: {
    en: "Pharmacist",
    hi: "दवा विक्रेता",
    gu: "ફાર્માસિસ્ટ",
    mr: "औषध विक्रेता",
  },
  "Laboratory Technician": {
    en: "Laboratory Technician",
    hi: "लैब तकनीशियन",
    gu: "લેબોરેટરી ટેકનિશિયન",
    mr: "प्रयोगशाळा तंत्रज्ञ",
  },
  Receptionist: {
    en: "Receptionist",
    hi: "रिसेप्शनिस्ट",
    gu: "રિસેપ્શનિસ્ટ",
    mr: "स्वागततज्ज्ञ",
  },
  "Health Worker": {
    en: "Health Worker",
    hi: "स्वास्थ्य कार्यकर्ता",
    gu: "આરોગ્ય કાર્યકર",
    mr: "आरोग्य सेवक",
  },
  Patient: {
    en: "Patient",
    hi: "मरीज़",
    gu: "દર્દી",
    mr: "रुग्ण",
  },

  // Auth & General UI Labels
  "Sign In": {
    en: "Sign In",
    hi: "साइन इन करें",
    gu: "સાઇન ઇન કરો",
    mr: "साइन इन करा",
  },
  "Sign Out": {
    en: "Sign Out",
    hi: "साइन आउट",
    gu: "સાઇન આઉટ",
    mr: "साइन आउट",
  },
  "Welcome Back": {
    en: "Welcome Back",
    hi: "आपका स्वागत है",
    gu: "આપનું સ્વાગત છે",
    mr: "सुस्वागतम",
  },
  "Official Email": {
    en: "Official Email",
    hi: "आधिकारिक ईमेल",
    gu: "સત્તાવાર ઇમેઇલ",
    mr: "अधिकृत ईमेल",
  },
  Password: {
    en: "Password",
    hi: "पासवर्ड",
    gu: "પાસવર્ડ",
    mr: "पासवर्ड",
  },
  "Remember Me": {
    en: "Remember Me",
    hi: "याद रखें",
    gu: "યાદ રાખો",
    mr: "लक्षात ठेवा",
  },
  "Verify & Login": {
    en: "Verify & Login",
    hi: "सत्यापित करें और लॉगिन करें",
    gu: "ચકાસો અને લોગિન કરો",
    mr: "पडताळणी करा आणि लॉगिन करा",
  },
  "Forgot Password?": {
    en: "Forgot Password?",
    hi: "पासवर्ड भूल गए?",
    gu: "પાસવર્ડ ભૂલી ગયા છો?",
    mr: "पासवर्ड विसरलात?",
  },
  "Choose Language": {
    en: "Choose Language",
    hi: "भाषा चुनें",
    gu: "ભાષા પસંદ કરો",
    mr: "भाषा निवडा",
  },
  "Create an account": {
    en: "Create an account",
    hi: "खाता बनाएं",
    gu: "ખાતું બનાવો",
    mr: "खाते तयार करा",
  },
  "Register using official details": {
    en: "Register using official healthcare details to securely access the platform.",
    hi: "प्लेटफ़ॉर्म को सुरक्षित रूप से एक्सेस करने के लिए अपने आधिकारिक स्वास्थ्य विवरण का उपयोग करके पंजीकरण करें।",
    gu: "પ્લેટફોર્મને સુરક્ષિત રીતે ઍક્સેસ કરવા માટે તમારી સત્તાવાર આરોગ્ય વિગતોનો ઉપયોગ કરીને નોંધણી કરો.",
    mr: "प्लॅटफॉर्मवर सुरक्षितपणे प्रवेश करण्यासाठी आपल्या अधिकृत आरोग्य तपशीलांचा वापर करून नोंदणी करा.",
  },
  "Select Your Role": {
    en: "Select Your Role",
    hi: "अपनी भूमिका चुनें",
    gu: "તમારી ભૂમિકા પસંદ કરો",
    mr: "आपली भूमिका निवडा",
  },
  "Edit Profile": {
    en: "Edit Profile",
    hi: "प्रोफ़ाइल संपादित करें",
    gu: "પ્રોફાઇલ સંપાદિત કરો",
    mr: "प्रोफाइल संपादित करा",
  },
  "Personal Information": {
    en: "Personal Information",
    hi: "व्यक्तिगत जानकारी",
    gu: "વ્યક્તિગત માહિતી",
    mr: "वैयक्तिक माहिती",
  },
  "Full Name": {
    en: "Full Name",
    hi: "पूरा नाम",
    gu: "પૂરું નામ",
    mr: "पूर्ण नाव",
  },
  "Mobile Number": {
    en: "Mobile Number",
    hi: "मोबाइल नंबर",
    gu: "મોબાઇલ નંબર",
    mr: "मोबाईल क्रमांक",
  },
  Designation: {
    en: "Designation",
    hi: "पद",
    gu: "હોદ્દો",
    mr: "पदनाम",
  },
  Save: {
    en: "Save",
    hi: "सहेजें",
    gu: "સાચવો",
    mr: "जतन करा",
  },
  Cancel: {
    en: "Cancel",
    hi: "रद्द करें",
    gu: "રદ કરો",
    mr: "रद्द करा",
  },
  "Active Sessions": {
    en: "Active Sessions",
    hi: "सक्रिय सत्र",
    gu: "સક્રિય સત્રો",
    mr: "सक्रिय सत्र",
  },
  "Logout from All Devices": {
    en: "Logout from All Devices",
    hi: "सभी उपकरणों से लॉगआउट करें",
    gu: "બધા ઉપકરણોમાંથી લોગઆઉट કરો",
    mr: "सर्व उपकरणांमधून लॉगआउट करा",
  },
  "Assigned Health Centre": {
    en: "Assigned Health Centre",
    hi: "आवंटित स्वास्थ्य केंद्र",
    gu: "નિયુક્ત આરોગ્ય કેન્દ્ર",
    mr: "नियुक्त आरोग्य केंद्र",
  },
};

export function getActiveLanguage(): LangCode {
  if (typeof window === "undefined") return "en";
  const stored = localStorage.getItem("smarthealth_lang");
  if (stored === "hi" || stored === "gu" || stored === "mr") return stored;
  return "en";
}

export function t(key: string, langOverride?: LangCode): string {
  const currentLang = langOverride || getActiveLanguage();
  const entry = translations[key];
  if (!entry) return key;
  return entry[currentLang] || entry["en"] || key;
}
