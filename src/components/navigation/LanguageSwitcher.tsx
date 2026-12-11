import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe } from 'lucide-react';
import type { SupportedLanguage } from '../../types/index.ts';

const languageOptions: {
  code: SupportedLanguage;
  shortCode: string;
  label: string;
}[] = [
  { code: 'en', shortCode: 'EN', label: 'English' },
  { code: 'am', shortCode: 'AM', label: 'አማርኛ' },
  { code: 'om', shortCode: 'OR', label: 'Afaan Oromoo' },
];

interface LanguageSwitcherProps {
  language: SupportedLanguage;
  label: string;
  onChange: (language: SupportedLanguage) => void;
}

export function LanguageSwitcher({ language, label, onChange }: LanguageSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = languageOptions.find((option) => option.code === language) ?? languageOptions[0];

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className="language-switcher relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setIsOpen(false);
      }}
      onBlur={(event) => {
        if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
    >
      <button
        type="button"
        aria-label={`${label}: ${selected.label}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
        onFocus={() => setIsOpen(true)}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2.5 text-sm font-semibold text-[#0F3D3E] transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#C59B27]"
      >
        <Globe className="h-4 w-4 text-slate-500" aria-hidden="true" />
        <span>{selected.shortCode}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-slate-500 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label={label}
          className="language-switcher-menu absolute right-0 top-full z-[70] mt-1 min-w-44 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
        >
          {languageOptions.map((option) => (
            <button
              key={option.code}
              type="button"
              role="menuitemradio"
              aria-checked={language === option.code}
              onClick={() => {
                onChange(option.code);
                setIsOpen(false);
              }}
              className={`block min-h-11 w-full rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-[#C59B27] ${
                language === option.code
                  ? 'bg-[#F2EFE9] font-semibold text-[#0F3D3E]'
                  : 'text-slate-700'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
