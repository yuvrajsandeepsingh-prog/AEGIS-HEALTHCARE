import React, { useState, useEffect } from 'react';
import { Sparkles, Sun, Heart, Coffee, Leaf, ChevronDown, ChevronUp } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface ThoughtOfTheDayProps {
  patientName?: string;
}

interface DailyThought {
  quote: string;
  reflection: string;
  theme: string;
  quoteHi?: string;
  reflectionHi?: string;
  themeHi?: string;
  icon: 'sun' | 'heart' | 'leaf' | 'sparkles' | 'coffee';
}

const CURATED_THOUGHTS: DailyThought[] = [
  {
    quote: 'Small steps are still progress. Give yourself time.',
    reflection: 'Recovery is rarely a straight line. Every quiet hour you spend resting and every gentle breath you take is helping your body rebuild.',
    theme: 'Pacing & Healing',
    quoteHi: 'छोटे कदम भी प्रगति हैं। अपने शरीर को आवश्यक समय दें।',
    reflectionHi: 'स्वास्थ्य लाभ हमेशा एक सीधी रेखा में नहीं होता। आपका हर शांत विश्राम और हर सहज सांस आपके शरीर को पुनः स्वस्थ करने में मदद कर रही है।',
    themeHi: 'गति और उपचार',
    icon: 'sun'
  },
  {
    quote: 'You deserve patience, care, and kindness — especially from yourself.',
    reflection: 'It is natural to feel tired or vulnerable while recovering. Treat your body with the gentle respect you would give to someone you love deeply.',
    theme: 'Self-Compassion',
    quoteHi: 'आप धैर्य, देखभाल और दयालुता के पात्र हैं — विशेष रूप से स्वयं से।',
    reflectionHi: 'सर्जरी के बाद थकान महसूस होना स्वाभाविक है। अपने शरीर का उसी तरह कोमल सम्मान करें जैसे आप किसी प्रियजन का करते हैं।',
    themeHi: 'आत्म-सहानुभूति',
    icon: 'heart'
  },
  {
    quote: 'Rest is not time lost; it is essential medicine.',
    reflection: 'Your cells do their deepest healing when you allow yourself to pause without guilt. Listen to what your body is asking of you today.',
    theme: 'Honoring Rest',
    quoteHi: 'आराम खोया हुआ समय नहीं है; यह एक अनिवार्य दवा है।',
    reflectionHi: 'जब आप बिना किसी अपराधबोध के आराम करते हैं, तो आपकी कोशिकाएं सबसे गहरा उपचार करती हैं। आज अपने शरीर की आवश्यकता को समझें।',
    themeHi: 'विश्राम का सम्मान',
    icon: 'leaf'
  },
  {
    quote: 'Take this day one moment, one breath, and one step at a time.',
    reflection: 'You do not need to solve the entire journey today. Just being here and taking each hour as it comes is enough.',
    theme: 'Presence',
    quoteHi: 'इस दिन को एक क्षण, एक सांस और एक कदम के रूप में लें।',
    reflectionHi: 'आपको पूरी यात्रा आज ही पूरी नहीं करनी है। बस यहाँ होना और हर घंटे को सहजता से लेना ही पर्याप्त है।',
    themeHi: 'सजग उपस्थिति',
    icon: 'coffee'
  },
  {
    quote: 'Healing does not mean being free of discomfort; it means moving gently forward.',
    reflection: 'Acknowledge how far you have already come from your admission and procedure. Give your healing process credit for the quiet work it is doing.',
    theme: 'Steady Recovery',
    quoteHi: 'उपचार का अर्थ असुविधा से मुक्त होना नहीं; बल्कि सहजता से आगे बढ़ना है।',
    reflectionHi: 'पहचानें कि आप अस्पताल में भर्ती होने से अब तक कितना आगे आ चुके हैं। अपनी शांत उपचार प्रक्रिया पर विश्वास रखें।',
    themeHi: 'सतत रिकवरी',
    icon: 'sparkles'
  },
  {
    quote: 'Asking for help or taking extra time is a sign of wisdom, not weakness.',
    reflection: 'Your care team, loved ones, and clinicians are here to support you. Lean on the care surrounding you whenever you need it.',
    theme: 'Support & Trust',
    quoteHi: 'मदद मांगना या अतिरिक्त समय लेना समझदारी का संकेत है, कमजोरी का नहीं।',
    reflectionHi: 'आपकी केयर टीम, परिजन और डॉक्टर आपकी सहायता के लिए उपस्थित हैं। जब भी आवश्यकता हो, उन पर पूरा भरोसा रखें।',
    themeHi: 'सहयोग और विश्वास',
    icon: 'heart'
  },
  {
    quote: 'Notice the quiet victories: an easier breath, a sip of water, a peaceful moment.',
    reflection: 'Big milestones get celebrated on charts, but it is the small quiet moments of comfort that carry you through each day.',
    theme: 'Quiet Milestones',
    quoteHi: 'छोटी जीतों पर ध्यान दें: एक सहज सांस, पानी का एक घूंट, एक शांत सुखद पल।',
    reflectionHi: 'बड़े मील के पत्थर चार्ट पर दर्ज होते हैं, लेकिन ये छोटे सहज पल ही आपको हर दिन संबल प्रदान करते हैं।',
    themeHi: 'सहज मील के पत्थर',
    icon: 'sun'
  },
  {
    quote: 'Be gentle with your expectations. Healing follows its own season.',
    reflection: 'Some days will feel stronger than others, and that is a normal part of post-surgical recovery. Steady patience is your greatest ally.',
    theme: 'Patience',
    quoteHi: 'अपनी अपेक्षाओं में सौम्य रहें। उपचार का अपना एक प्राकृतिक समय होता है।',
    reflectionHi: 'कुछ दिन दूसरों की तुलना में अधिक ऊर्जावान महसूस हो सकते हैं, यह सामान्य है। निरंतर धैर्य ही आपका सबसे बड़ा साथी है।',
    themeHi: 'धैर्य और शांति',
    icon: 'leaf'
  },
  {
    quote: 'Your only job today is to heal and be cared for.',
    reflection: 'Let other concerns wait outside your recovery space. Today belongs to rest, hydration, comfort, and steady renewal.',
    theme: 'Dedicated Healing',
    quoteHi: 'आज आपका एकमात्र कार्य स्वस्थ होना और देखभाल प्राप्त करना है।',
    reflectionHi: 'अन्य चिंताओं को अपने रिकवरी क्षेत्र से बाहर रहने दें। आज का दिन केवल विश्राम, जलपान और नए स्वास्थ्य के लिए है।',
    themeHi: 'समर्पित उपचार',
    icon: 'coffee'
  },
  {
    quote: 'Even when progress feels slow, your body is continuously putting itself back together.',
    reflection: 'Trust the quiet resilience working within you. Every day of proper rest and nutrition builds lasting strength.',
    theme: 'Trusting Your Body',
    quoteHi: 'प्रगति धीमी लगे तब भी आपका शरीर लगातार स्वयं को भीतर से स्वस्थ कर रहा है।',
    reflectionHi: 'अपने भीतर कार्य कर रही शांत शक्ति पर भरोसा रखें। उचित विश्राम और सही पोषण से स्थायी शक्ति का निर्माण होता है।',
    themeHi: 'शरीर पर विश्वास',
    icon: 'sparkles'
  }
];

export const ThoughtOfTheDay: React.FC<ThoughtOfTheDayProps> = ({ patientName = 'Patient' }) => {
  const { t, language } = useLanguage();
  const [isExpanded, setIsExpanded] = useState(false);

  // Deterministic daily selection based on local calendar date
  const today = new Date();
  const dateKey = today.toLocaleDateString('en-CA');
  const formattedDisplayDate = today.toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  });

  const dateHash = dateKey.split('-').reduce((acc, part) => acc * 31 + parseInt(part, 10), 0);
  const thoughtIndex = Math.abs(dateHash) % CURATED_THOUGHTS.length;
  const todayThought = CURATED_THOUGHTS[thoughtIndex];

  // Remember expanded/collapsed preference in localStorage (defaults collapsed so health info stays primary)
  useEffect(() => {
    try {
      const storedPref = localStorage.getItem('aegis_thought_expanded');
      if (storedPref === 'true') {
        setIsExpanded(true);
      }
    } catch {
      // ignore storage access issues
    }
  }, []);

  const toggleExpanded = () => {
    const nextState = !isExpanded;
    setIsExpanded(nextState);
    try {
      localStorage.setItem('aegis_thought_expanded', String(nextState));
    } catch {
      // ignore
    }
  };

  const renderIcon = () => {
    switch (todayThought.icon) {
      case 'sun':
        return <Sun className="w-4 h-4 text-[#287C73]" />;
      case 'heart':
        return <Heart className="w-4 h-4 text-[#287C73]" />;
      case 'leaf':
        return <Leaf className="w-4 h-4 text-[#287C73]" />;
      case 'coffee':
        return <Coffee className="w-4 h-4 text-[#287C73]" />;
      case 'sparkles':
      default:
        return <Sparkles className="w-4 h-4 text-[#287C73]" />;
    }
  };

  const currentQuote = language === 'hi' && todayThought.quoteHi ? todayThought.quoteHi : todayThought.quote;
  const currentReflection = language === 'hi' && todayThought.reflectionHi ? todayThought.reflectionHi : todayThought.reflection;
  const currentTheme = language === 'hi' && todayThought.themeHi ? todayThought.themeHi : todayThought.theme;

  return (
    <aside
      aria-label="Thought of the Day"
      className="rounded-[20px] border border-[#E2E8ED] bg-[#FFFFFF] px-5 py-4 transition-colors"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E7F2EE]">
            {renderIcon()}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-[#287C73]">
                {t('thought.title', 'Thought of the Day')}
              </span>
              <span className="text-xs text-[#626B73]">{formattedDisplayDate}</span>
            </div>
            {!isExpanded && (
              <p className="text-sm text-[#1D1D1F] truncate">“{currentQuote}”</p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={toggleExpanded}
          aria-expanded={isExpanded}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F5F5F7] hover:bg-[#E7F2EE] text-[#626B73] hover:text-[#287C73] text-xs font-medium transition-colors cursor-pointer shrink-0"
          aria-label={isExpanded ? t('thought.minimize', 'Collapse Thought of the Day') : t('thought.show', 'Expand Thought of the Day')}
        >
          <span>{isExpanded ? 'Hide' : 'Read'}</span>
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-[#E2E8ED] space-y-2">
          <p className="text-xs font-medium text-[#626B73]">
            {language === 'hi'
              ? `${patientName} के स्वास्थ्य लाभ के लिए प्रेरणा · ${currentTheme}`
              : `${currentTheme} · Daily note for ${patientName}`}
          </p>
          <blockquote className="text-base sm:text-lg font-semibold text-[#1D1D1F] leading-snug">
            “{currentQuote}”
          </blockquote>
          <p className="text-[15px] text-[#626B73] leading-relaxed max-w-3xl">
            {currentReflection}
          </p>
        </div>
      )}
    </aside>
  );
};
