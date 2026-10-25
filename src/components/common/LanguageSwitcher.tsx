import React, { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useLanguage, AppLanguage } from '../../context/LanguageContext';

interface LanguageSwitcherProps {
  className?: string;
  variant?: 'header' | 'dashboard' | 'compact';
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  className = '',
  variant = 'header'
}) => {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const languages: Array<{ code: AppLanguage; label: string; subLabel: string; flag: string }> = [
    { code: 'en', label: 'English', subLabel: 'English (US)', flag: '🇺🇸' },
    { code: 'hi', label: 'हिन्दी', subLabel: 'Hindi', flag: '🇮🇳' }
  ];

  const currentLang = languages.find((l) => l.code === language) || languages[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectLanguage = (code: AppLanguage) => {
    setLanguage(code);
    setIsOpen(false);
  };

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      {/* Trigger Button with accessible touch target (min 40px height) */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label="Change language / भाषा बदलें"
        className={`flex items-center gap-2 px-3 py-2 sm:py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-1 select-none ${
          variant === 'dashboard'
            ? 'bg-teal-50/80 hover:bg-teal-100/80 border-teal-200/90 text-teal-900 shadow-2xs'
            : variant === 'compact'
            ? 'bg-white hover:bg-stone-50 border-stone-200 text-stone-700'
            : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800 shadow-2xs'
        }`}
      >
        <Globe className="w-4 h-4 text-teal-700 shrink-0" />
        <span className="font-bold tracking-tight text-xs sm:text-sm">
          {currentLang.label}
        </span>
        <span className="text-[10px] text-stone-500 hidden sm:inline font-normal">
          ({currentLang.code.toUpperCase()})
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-stone-400 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          role="listbox"
          aria-label="Language options"
          className="absolute right-0 mt-1.5 w-48 sm:w-52 bg-white rounded-2xl shadow-xl border border-stone-200 p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100 text-left"
        >
          <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400 border-b border-stone-100 mb-1">
            Select Language / भाषा चुनें
          </div>

          <div className="space-y-1">
            {languages.map((lang) => {
              const isSelected = language === lang.code;
              return (
                <button
                  key={lang.code}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelectLanguage(lang.code)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition-colors cursor-pointer text-left ${
                    isSelected
                      ? 'bg-teal-50 text-teal-950 font-bold border border-teal-200/60'
                      : 'text-stone-700 hover:bg-stone-50 font-medium'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-base shrink-0">{lang.flag}</span>
                    <div>
                      <div className="text-xs font-bold leading-tight text-stone-900">
                        {lang.label}
                      </div>
                      <div className="text-[10px] text-stone-500 font-normal">
                        {lang.subLabel}
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <Check className="w-4 h-4 text-teal-700 shrink-0 ml-2" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-1.5 pt-1.5 border-t border-stone-100 px-2 py-1 text-[10px] text-stone-400 text-center">
            Clinical records remain in source English
          </div>
        </div>
      )}
    </div>
  );
};
