import React, { createContext, useContext, useState, useEffect } from 'react';

export type TextSize = 'small' | 'default' | 'large' | 'extra_large';
export type AppLanguage = 'en' | 'es' | 'fr';

export interface AccessibilitySettings {
  textSize: TextSize;
  highContrast: boolean;
  reducedMotion: boolean;
  language: AppLanguage;
}

interface AccessibilityContextType extends AccessibilitySettings {
  setTextSize: (size: TextSize) => void;
  setHighContrast: (enabled: boolean) => void;
  setReducedMotion: (enabled: boolean) => void;
  setLanguage: (lang: AppLanguage) => void;
  resetToDefaults: () => void;
  t: (key: string, fallback?: string) => string;
}

const DEFAULT_SETTINGS: AccessibilitySettings = {
  textSize: 'default',
  highContrast: false,
  reducedMotion: false,
  language: 'en'
};

const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  en: {
    'nav.home': 'Home',
    'nav.care': 'Care Hub',
    'nav.medications': 'Medications',
    'nav.appointments': 'Appointments',
    'nav.recovery': 'Recovery Progress',
    'nav.journey': 'Hospital Journey',
    'nav.records': 'Medical Records',
    'nav.body_map': '3D Body Map',
    'nav.settings': 'Accessibility & Profile',
    'welcome.greeting': 'Good morning',
    'welcome.subtitle': 'Your health, one step at a time.',
    'settings.title': 'Patient Accessibility & Language Settings',
    'settings.subtitle': 'Customize typography sizing, visual contrast, motion preferences, and language options.',
    'settings.textSize': 'Text Size',
    'settings.contrast': 'High Contrast Mode',
    'settings.motion': 'Reduced Motion & Animations',
    'settings.language': 'Language Preference',
    'settings.reset': 'Reset to Default Preferences',
    'settings.preview': 'Immediate Live Preview',
    'btn.save': 'Save Preferences',
    'btn.cancel': 'Cancel'
  },
  es: {
    'nav.home': 'Inicio',
    'nav.care': 'Centro de Atención',
    'nav.medications': 'Medicamentos',
    'nav.appointments': 'Citas Médicas',
    'nav.recovery': 'Progreso de Recuperación',
    'nav.journey': 'Trayectoria Hospitalaria',
    'nav.records': 'Historial Médico',
    'nav.body_map': 'Mapa Corporal 3D',
    'nav.settings': 'Accesibilidad y Perfil',
    'welcome.greeting': 'Buenos días',
    'welcome.subtitle': 'Su salud, un paso a la vez.',
    'settings.title': 'Configuración de Accesibilidad e Idioma',
    'settings.subtitle': 'Personalice el tamaño del texto, contraste visual, preferencias de movimiento e idioma.',
    'settings.textSize': 'Tamaño del Texto',
    'settings.contrast': 'Modo de Alto Contraste',
    'settings.motion': 'Movimiento Reducido y Animaciones',
    'settings.language': 'Preferencia de Idioma',
    'settings.reset': 'Restablecer Preferencias Predeterminadas',
    'settings.preview': 'Vista Previa en Vivo',
    'btn.save': 'Guardar Preferencias',
    'btn.cancel': 'Cancelar'
  },
  fr: {
    'nav.home': 'Accueil',
    'nav.care': 'Centre de Soins',
    'nav.medications': 'Médicaments',
    'nav.appointments': 'Rendez-vous',
    'nav.recovery': 'Progrès de Rétablissement',
    'nav.journey': 'Parcours Hospitalier',
    'nav.records': 'Dossier Médical',
    'nav.body_map': 'Carte Corporelle 3D',
    'nav.settings': 'Accessibilité et Profil',
    'welcome.greeting': 'Bonjour',
    'welcome.subtitle': 'Votre santé, un pas à la fois.',
    'settings.title': 'Paramètres d\'Accessibilité et de Langue',
    'settings.subtitle': 'Personnalisez la taille du texte, le contraste visuel, les animations et la langue.',
    'settings.textSize': 'Taille du Texte',
    'settings.contrast': 'Mode Contraste Élevé',
    'settings.motion': 'Mouvement et Animations Réduits',
    'settings.language': 'Préférence de Langue',
    'settings.reset': 'Réinitialiser les Paramètres',
    'settings.preview': 'Aperçu en Direct',
    'btn.save': 'Enregistrer les Préférences',
    'btn.cancel': 'Annuler'
  }
};

const LOCAL_STORAGE_KEY = 'aegishealth_patient_accessibility';

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch {
      // fallback
    }
    return DEFAULT_SETTINGS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // fallback
    }
  }, [settings]);

  const setTextSize = (textSize: TextSize) => setSettings((s) => ({ ...s, textSize }));
  const setHighContrast = (highContrast: boolean) => setSettings((s) => ({ ...s, highContrast }));
  const setReducedMotion = (reducedMotion: boolean) => setSettings((s) => ({ ...s, reducedMotion }));
  const setLanguage = (language: AppLanguage) => setSettings((s) => ({ ...s, language }));
  const resetToDefaults = () => setSettings(DEFAULT_SETTINGS);

  const t = (key: string, fallback?: string): string => {
    const langDict = TRANSLATIONS[settings.language] || TRANSLATIONS.en;
    return langDict[key] || fallback || TRANSLATIONS.en[key] || key;
  };

  return (
    <AccessibilityContext.Provider
      value={{
        ...settings,
        setTextSize,
        setHighContrast,
        setReducedMotion,
        setLanguage,
        resetToDefaults,
        t
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = (): AccessibilityContextType => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    // Return fallback instance if used outside Provider
    return {
      ...DEFAULT_SETTINGS,
      setTextSize: () => {},
      setHighContrast: () => {},
      setReducedMotion: () => {},
      setLanguage: () => {},
      resetToDefaults: () => {},
      t: (k: string, fb?: string) => fb || k
    };
  }
  return context;
};
