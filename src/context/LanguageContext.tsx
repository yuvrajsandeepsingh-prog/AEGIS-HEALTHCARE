import React, { createContext, useContext, useState, useEffect } from 'react';

export type AppLanguage = 'en' | 'hi';

export interface LanguageContextType {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: string, fallback?: string) => string;
}

const LOCAL_STORAGE_KEY = 'aegishealth_app_language';

export const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  en: {
    // Navigation & Sidebar
    'nav.home': 'Home',
    'nav.care': 'Care Hub',
    'nav.medications': 'Medications & Stock',
    'nav.appointments': 'Appointments & Follow-ups',
    'nav.recovery': 'Recovery Progress',
    'nav.journey': 'Hospital Journey',
    'nav.records': 'Medical Records & Reports',
    'nav.body_map': '3D Body Map',
    'nav.doctor_contact': 'Contact Care Team',
    'nav.consent': 'Consent & Procedures',
    'nav.access_history': 'Data Access History',
    'nav.profile': 'Accessibility & Safety',
    'nav.timeline': 'Smart Care Timeline',

    // Dashboard Welcome
    'welcome.good_morning': 'Good morning',
    'welcome.subtitle': 'Your health, one step at a time.',
    'welcome.hospital_tag': 'St. Jude Medical Center · Post-Discharge Care',
    'welcome.post_op_day': 'Post-Op Day 4',
    'welcome.procedure': 'Procedure: Laparoscopic Cholecystectomy',
    'welcome.lead_surgeon': 'Lead Surgeon',
    'welcome.btn_progress': 'Log Daily Progress',
    'welcome.btn_prescription': 'Digital Prescription',
    'welcome.btn_care_team': 'Contact Care Team',
    'welcome.care_today': 'Your care today',
    'welcome.explore_health': 'Explore your health',

    // Thought of the Day
    'thought.title': 'Thought of the Day',
    'thought.subtitle': 'Daily encouragement for your steady recovery.',
    'thought.show': 'Show Thought',
    'thought.minimize': 'Minimize',
    'thought.next': 'Next Thought',

    // Medications Card & Section
    'meds.title': 'Medications',
    'meds.subtitle': 'Next prescribed dose and daily schedule',
    'meds.next_dose': 'Next Scheduled Dose',
    'meds.doses_taken': 'Doses Taken',
    'meds.log_dose': 'Log Dose Taken',
    'meds.view_schedule': 'Complete medication schedule',
    'meds.remaining_stock': 'Remaining Stock',
    'meds.refill_needed': 'Refill Soon',

    // Appointments Card & Section
    'appt.title': 'Appointments',
    'appt.subtitle': 'Next clinical visit and reminders',
    'appt.next': 'Next Appointment',
    'appt.confirmed': 'Confirmed',
    'appt.view_details': 'View appointment details',
    'appt.book': 'Schedule Follow-Up',

    // Progress & Reports Card
    'progress.title': 'Progress & Reports',
    'progress.desc': 'Recovery trends, medical records and report comparisons.',
    'progress.btn_progress': 'Progress Tracker',
    'progress.btn_records': 'Medical Records',
    'progress.pain_score': 'Pain Score',
    'progress.recovery_status': 'Recovery Status',

    // Body Map Card
    'body_map.title': 'My Body Map',
    'body_map.desc': 'Interactive 3D anatomical viewer with surgical sites and internal organs.',
    'body_map.view_btn': 'View 3D Body Map',
    'body_map.under_treatment': 'Under Treatment',

    // Progress Section Tabs
    'progress.tab_clinical': 'Clinician-Documented Vitals & Recovery',
    'progress.tab_wellbeing': 'My Wellbeing Check-Ins',
    'progress.tab_timeline': 'Smart Care Timeline',
    'progress.tab_milestones': 'Care Journey Milestones',
    'progress.log_today': 'Log Today\'s Wellbeing',
    'progress.message_doctor': 'Message Dr. Chen',
    'progress.week_summary': 'Your Progress This Week',
    'progress.changes_since': 'Changes Since Your Last Update',

    // Wellbeing Check-in Form
    'checkin.modal_title': 'Log Today\'s Wellbeing Check-In',
    'checkin.modal_desc': 'Record how you are feeling today to track your recovery and alert your care team if needed.',
    'checkin.mood_label': 'How are you feeling overall today?',
    'checkin.pain_label': 'Pain Level (0 = None, 10 = Severe)',
    'checkin.energy_label': 'Energy Level (1 = Very low, 5 = Energetic)',
    'checkin.mobility_label': 'Mobility Status',
    'checkin.notes_label': 'Personal Recovery Notes (Optional)',
    'checkin.notes_placeholder': 'e.g., Slept 7 hours, incisions felt less tight after morning walk...',
    'checkin.submit': 'Save Check-In',
    'checkin.cancel': 'Cancel',
    'checkin.mood_peaceful': 'Peaceful',
    'checkin.mood_calm': 'Calm',
    'checkin.mood_managing': 'Managing',
    'checkin.mood_fatigued': 'Fatigued',
    'checkin.mood_sore': 'Sore',
    'checkin.mood_anxious': 'Anxious',

    // Smart Care Timeline
    'timeline.title': 'Patient Longitudinal Care Timeline',
    'timeline.subtitle': 'A complete, chronological overview of hospital admissions, diagnostic reports, medication administration, doctor appointments, and daily recovery progress.',
    'timeline.filter_all': 'All Events',
    'timeline.filter_appt': 'Appointments',
    'timeline.filter_meds': 'Medications & MAR',
    'timeline.filter_reports': 'Lab Reports',
    'timeline.filter_recovery': 'Recovery Progress',
    'timeline.filter_journey': 'Hospital Journey',
    'timeline.filter_consents': 'Consents & Procedures',
    'timeline.search_placeholder': 'Search timeline by keyword, doctor, or reference ID...',
    'timeline.sort_newest': 'Newest First',
    'timeline.sort_oldest': 'Oldest First',
    'timeline.conflicts_only': 'Conflicts Only',
    'timeline.view_original': 'View Original Record',
    'timeline.empty': 'No timeline events found',

    // AI Medical Assistant
    'ai.title': 'AI Medical Assistant',
    'ai.subtitle': 'Verified clinical guidance for David Vance',
    'ai.welcome': 'Hello David. I am your AegisHealth Clinical AI Assistant. You can ask me about your medications, schedule, stock refills, post-op recovery instructions, or recent laboratory reports.',
    'ai.tab_ask': 'Ask Clinical AI',
    'ai.tab_summary': 'Care Summary',
    'ai.tab_sources': 'Verified Sources',
    'ai.input_placeholder': 'Ask a question about your medications, recovery, or diet...',
    'ai.suggested': 'Suggested Clinical Questions',
    'ai.disclaimer': 'Informational AI assistance based on your verified medical chart. For medical emergencies, call 911 or alert your nursing team immediately.',

    // Common Buttons & Badges
    'common.language': 'Language',
    'common.verified': 'Verified Medical Chart',
    'common.active': 'Active',
    'common.close': 'Close',
    'common.dismiss': 'Dismiss',
    'common.reset': 'Reset',
    'common.save': 'Save',
    'common.loading': 'Loading...',
    'common.error': 'An error occurred',
    'common.success': 'Saved successfully',
    'common.date_pending': 'Date Pending'
  },
  hi: {
    // Navigation & Sidebar
    'nav.home': 'होम (मुख्य पृष्ठ)',
    'nav.care': 'केयर हब (देखभाल)',
    'nav.medications': 'दवाएं और स्टॉक',
    'nav.appointments': 'अपॉइंटमेंट और परामर्श',
    'nav.recovery': 'रिकवरी प्रगति',
    'nav.journey': 'अस्पताल यात्रा',
    'nav.records': 'मेडिकल रिकॉर्ड्स और रिपोर्ट',
    'nav.body_map': '3D बॉडी मैप (शरीर रचना)',
    'nav.doctor_contact': 'केयर टीम से संपर्क करें',
    'nav.consent': 'सहमति और प्रक्रियाएं',
    'nav.access_history': 'डेटा एक्सेस इतिहास',
    'nav.profile': 'सुगमता और सुरक्षा सेटिंग्स',
    'nav.timeline': 'स्मार्ट केयर टाइमलाइन',

    // Dashboard Welcome
    'welcome.good_morning': 'शुभ प्रभात',
    'welcome.subtitle': 'आपका स्वास्थ्य, एक समय में एक कदम।',
    'welcome.hospital_tag': 'सेंट जूड मेडिकल सेंटर · डिस्चार्ज उपरांत देखभाल',
    'welcome.post_op_day': 'ऑपरेशन के बाद का दिन 4',
    'welcome.procedure': 'सर्जरी: लेप्रोस्कोपिक कोलेसिस्टेक्टॉमी (पित्ताशय निष्कासन)',
    'welcome.lead_surgeon': 'मुख्य सर्जन',
    'welcome.btn_progress': 'दैनिक प्रगति दर्ज करें',
    'welcome.btn_prescription': 'डिजिटल प्रिस्क्रिप्शन',
    'welcome.btn_care_team': 'केयर टीम से संपर्क करें',
    'welcome.care_today': 'आज की आपकी देखभाल',
    'welcome.explore_health': 'अपने स्वास्थ्य की जानकारी लें',

    // Thought of the Day
    'thought.title': 'आज का सुविचार',
    'thought.subtitle': 'आपके सतत स्वास्थ्य लाभ और रिकवरी के लिए दैनिक प्रेरणा।',
    'thought.show': 'सुविचार देखें',
    'thought.minimize': 'छोटा करें',
    'thought.next': 'अगला विचार',

    // Medications Card & Section
    'meds.title': 'दवाइयां (Medications)',
    'meds.subtitle': 'अगली निर्धारित खुराक और दैनिक समय-सारणी',
    'meds.next_dose': 'अगली निर्धारित खुराक',
    'meds.doses_taken': 'ली गई खुराकें',
    'meds.log_dose': 'खुराक दर्ज करें',
    'meds.view_schedule': 'दवाइयों की पूरी समय-सारणी देखें',
    'meds.remaining_stock': 'शेष स्टॉक',
    'meds.refill_needed': 'जल्द रीफिल करें',

    // Appointments Card & Section
    'appt.title': 'अपॉइंटमेंट्स (Appointments)',
    'appt.subtitle': 'अगली क्लिनिकल मुलाकात और रिमाइंडर',
    'appt.next': 'अगला अपॉइंटमेंट',
    'appt.confirmed': 'पुष्टीकृत (Confirmed)',
    'appt.view_details': 'अपॉइंटमेंट विवरण देखें',
    'appt.book': 'फॉलो-अप शेड्यूल करें',

    // Progress & Reports Card
    'progress.title': 'प्रगति और रिपोर्ट्स (Progress & Reports)',
    'progress.desc': 'रिकवरी रुझान, मेडिकल रिकॉर्ड और परीक्षण परिणामों की तुलना।',
    'progress.btn_progress': 'प्रगति ट्रैकर',
    'progress.btn_records': 'मेडिकल रिकॉर्ड्स',
    'progress.pain_score': 'दर्द का स्तर (Pain Score)',
    'progress.recovery_status': 'रिकवरी स्थिति',

    // Body Map Card
    'body_map.title': 'माई बॉडी मैप (3D Body Map)',
    'body_map.desc': 'सर्जिकल साइट्स और आंतरिक अंगों का इंटरैक्टिव 3D एनाटॉमी व्यूअर।',
    'body_map.view_btn': '3D बॉडी मैप देखें',
    'body_map.under_treatment': 'उपचाराधीन अंग',

    // Progress Section Tabs
    'progress.tab_clinical': 'चिकित्सक द्वारा दर्ज महत्वपूर्ण संकेत (Vitals)',
    'progress.tab_wellbeing': 'मेरी दैनिक स्वास्थ्य जांच (Check-Ins)',
    'progress.tab_timeline': 'स्मार्ट केयर टाइमलाइन (Care Timeline)',
    'progress.tab_milestones': 'केयर यात्रा के मील के पत्थर (Milestones)',
    'progress.log_today': 'आज का स्वास्थ्य दर्ज करें',
    'progress.message_doctor': 'डॉ. चेन को संदेश भेजें',
    'progress.week_summary': 'इस सप्ताह की आपकी रिकवरी प्रगति',
    'progress.changes_since': 'पिछले अपडेट के बाद से आए बदलाव',

    // Wellbeing Check-in Form
    'checkin.modal_title': 'दैनिक स्वास्थ्य प्रगति दर्ज करें',
    'checkin.modal_desc': 'अपनी रिकवरी को ट्रैक करने और आवश्यकता पड़ने पर केयर टीम को सचेत करने के लिए आज की स्थिति दर्ज करें।',
    'checkin.mood_label': 'आज आप समग्र रूप से कैसा महसूस कर रहे हैं?',
    'checkin.pain_label': 'दर्द का स्तर (0 = बिल्कुल नहीं, 10 = अत्यंत तीव्र)',
    'checkin.energy_label': 'ऊर्जा स्तर (1 = बहुत कम, 5 = ऊर्जावान)',
    'checkin.mobility_label': 'गतिशीलता की स्थिति (Mobility)',
    'checkin.notes_label': 'व्यक्तिगत रिकवरी नोट्स (वैकल्पिक)',
    'checkin.notes_placeholder': 'उदा. 7 घंटे की अच्छी नींद ली, सुबह टहलने के बाद चीरे वाले स्थान पर जकड़न कम महसूस हुई...',
    'checkin.submit': 'चेक-इन सहेजें',
    'checkin.cancel': 'रद्द करें',
    'checkin.mood_peaceful': 'प्रसन्नचित्त (Peaceful)',
    'checkin.mood_calm': 'शांत (Calm)',
    'checkin.mood_managing': 'प्रबंधित (Managing)',
    'checkin.mood_fatigued': 'थका हुआ (Fatigued)',
    'checkin.mood_sore': 'दर्दयुक्त (Sore)',
    'checkin.mood_anxious': 'चिंतित (Anxious)',

    // Smart Care Timeline
    'timeline.title': 'मरीज़ की विस्तृत केयर टाइमलाइन (Care Timeline)',
    'timeline.subtitle': 'अस्पताल में भर्ती, डिस्चार्ज, डायग्नोस्टिक रिपोर्ट, दवा प्रशासन, डॉक्टर अपॉइंटमेंट और दैनिक प्रगति का कालानुक्रमिक विवरण।',
    'timeline.filter_all': 'सभी घटनाएं',
    'timeline.filter_appt': 'अपॉइंटमेंट्स',
    'timeline.filter_meds': 'दवाएं और MAR',
    'timeline.filter_reports': 'लैब रिपोर्ट्स',
    'timeline.filter_recovery': 'रिकवरी प्रगति',
    'timeline.filter_journey': 'अस्पताल यात्रा',
    'timeline.filter_consents': 'सहमति और प्रक्रियाएं',
    'timeline.search_placeholder': 'कीवर्ड, डॉक्टर या रेफरेंस आईडी द्वारा टाइमलाइन खोजें...',
    'timeline.sort_newest': 'नवीनतम पहले',
    'timeline.sort_oldest': 'पुरातन पहले',
    'timeline.conflicts_only': 'केवल विसंगतियां',
    'timeline.view_original': 'मूल रिकॉर्ड देखें',
    'timeline.empty': 'कोई टाइमलाइन घटना नहीं मिली',

    // AI Medical Assistant
    'ai.title': 'AI मेडिकल असिस्टेंट',
    'ai.subtitle': 'डेविड वेंस के लिए सत्यापित क्लिनिकल मार्गदर्शन',
    'ai.welcome': 'नमस्ते डेविड। मैं आपका एजिसहेल्थ क्लिनिकल AI असिस्टेंट हूँ। आप मुझसे अपनी दवाओं, समय-सारणी, स्टॉक रीफिल, सर्जरी के बाद की सावधानियों या लैब रिपोर्ट के बारे में पूछ सकते हैं।',
    'ai.tab_ask': 'क्लिनिकल AI से पूछें',
    'ai.tab_summary': 'केयर सारांश',
    'ai.tab_sources': 'सत्यापित स्रोत',
    'ai.input_placeholder': 'अपनी दवाओं, रिकवरी या आहार के बारे में प्रश्न पूछें...',
    'ai.suggested': 'सुझाए गए क्लिनिकल प्रश्न',
    'ai.disclaimer': 'आपके सत्यापित मेडिकल चार्ट पर आधारित AI सहायता। किसी भी आपात स्थिति के लिए तुरंत 911 पर कॉल करें या अस्पताल की केयर टीम से संपर्क करें।',

    // Common Buttons & Badges
    'common.language': 'भाषा (Language)',
    'common.verified': 'सत्यापित मेडिकल चार्ट',
    'common.active': 'सक्रिय',
    'common.close': 'बंद करें',
    'common.dismiss': 'खारिज करें',
    'common.reset': 'रीसेट',
    'common.save': 'सहेजें',
    'common.loading': 'लोड हो रहा है...',
    'common.error': 'त्रुटि उत्पन्न हुई',
    'common.success': 'सफलतापूर्वक सहेजा गया',
    'common.date_pending': 'तिथि प्रतीक्षारत'
  }
};

export const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  t: (key: string, fallback?: string) => fallback || key
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved === 'hi' || saved === 'en') {
        return saved;
      }
    } catch {
      // storage fallback
    }
    return 'en';
  });

  const setLanguage = (newLang: AppLanguage) => {
    setLanguageState(newLang);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, newLang);
    } catch {
      // storage fallback
    }
  };

  const t = (key: string, fallback?: string): string => {
    const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
    if (dict[key]) return dict[key];
    if (TRANSLATIONS.en[key]) return TRANSLATIONS.en[key];
    return fallback || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  return useContext(LanguageContext);
};
