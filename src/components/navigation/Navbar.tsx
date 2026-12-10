import { useState } from 'react';
import { Menu, X, Calendar, UserCheck, Search, Globe } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import type { PublicPage, SupportedLanguage } from '../../types/index.ts';

export function Navbar() {
  const {
    t,
    language,
    setLanguage,
    currentPage,
    setCurrentPage,
    setViewMode,
    currentUser,
    setAuthModalOpen,
    openBookingModal,
    setLookupModalOpen,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: PublicPage; label: string }[] = [
    { id: 'home', label: t.navHome },
    { id: 'rooms', label: t.navRooms },
    { id: 'amenities', label: t.navServices },
    { id: 'explore', label: t.navHarar },
    { id: 'contact', label: t.navContact },
  ];

  const handleNavigate = (page: PublicPage) => {
    setViewMode('public');
    setCurrentPage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Extracted Hotel Emblem + Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavigate('home')}
          className="inline-flex items-center gap-2.5 text-xl sm:text-2xl font-serif font-bold tracking-tight text-[#0F3D3E] whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-[#C59B27]"
        >
          <img
            src="/images/hotel/sumeya-logo.png"
            alt="Sumeya Hotel Emblem"
            className="w-9 h-9 rounded-full object-cover border border-slate-200/80 shadow-xs shrink-0"
          />
          <span>{t.brandName}</span>
        </button>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#0F3D3E] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#C59B27]'
                    : 'hover:text-[#0F3D3E]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single-line actions + Primary CTA */}
        <div className="hidden lg:flex items-center gap-4 shrink-0">
          <div className="flex items-center gap-1 text-xs font-medium text-slate-500 border-r border-slate-200 pr-3">
            <Globe className="w-3.5 h-3.5 text-slate-400 mr-0.5" aria-hidden="true" />
            {(['en', 'am', 'om'] as SupportedLanguage[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                className={`px-1.5 py-0.5 rounded uppercase transition-colors ${
                  language === lang
                    ? 'text-[#0F3D3E] font-bold underline decoration-[#C59B27] underline-offset-4'
                    : 'hover:text-[#0F3D3E]'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setLookupModalOpen(true)}
            className="text-sm font-medium text-slate-600 hover:text-[#0F3D3E] whitespace-nowrap shrink-0 transition-colors"
          >
            {t.myBooking}
          </button>

          {currentUser ? (
            <button
              type="button"
              onClick={() => setViewMode('dashboard')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D3E] hover:text-[#C59B27] whitespace-nowrap shrink-0 transition-colors"
            >
              <UserCheck className="w-4 h-4 text-[#C59B27]" />
              <span>{t.openDashboard}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="text-sm font-semibold text-[#0F3D3E] hover:text-[#C59B27] whitespace-nowrap shrink-0 transition-colors"
            >
              {t.signIn}
            </button>
          )}

          <button
            type="button"
            onClick={() => openBookingModal()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C59B27] hover:bg-[#AD861E] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors shadow-xs"
          >
            <Calendar className="w-4 h-4 text-white" />
            <span>{t.bookRoom}</span>
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => openBookingModal()}
            className="px-3 py-1.5 rounded-lg bg-[#C59B27] text-white text-xs font-semibold whitespace-nowrap"
          >
            {t.bookRoom}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-3 shadow-lg">
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'home' as PublicPage, label: t.navHome },
              { id: 'rooms' as PublicPage, label: t.navRooms },
              { id: 'amenities' as PublicPage, label: t.navServices },
              { id: 'restaurant' as PublicPage, label: t.navDining },
              { id: 'explore' as PublicPage, label: t.navHarar },
              { id: 'about' as PublicPage, label: t.navAbout },
              { id: 'gallery' as PublicPage, label: t.navGallery },
              { id: 'contact' as PublicPage, label: t.navContact },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  currentPage === item.id
                    ? 'bg-[#0F3D3E] text-white'
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {(['en', 'am', 'om'] as SupportedLanguage[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold uppercase ${
                    language === lang ? 'bg-[#C59B27] text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setLookupModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
              >
                <Search className="w-3.5 h-3.5" />
                {t.myBooking}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (currentUser) setViewMode('dashboard');
                  else setAuthModalOpen(true);
                }}
                className="px-3 py-2 rounded-lg bg-[#0F3D3E] text-white text-xs font-semibold"
              >
                {currentUser ? t.openDashboard : t.signIn}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
