import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Menu, X, Calendar, UserCheck, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import type { PublicPage } from '../../types/index.ts';
import { LanguageSwitcher } from './LanguageSwitcher.tsx';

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

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [mobileMenuOpen]);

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
    <>
    <header className="fixed inset-x-0 top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Extracted Hotel Emblem + Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavigate('home')}
          className="inline-flex items-center gap-2.5 text-xl sm:text-2xl font-serif font-bold tracking-tight text-[#0F3D3E] whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-[#C59B27]"
        >
          <img
            src="/images/hotel/sumeya-logo.png"
            alt={t.brandName}
            className="w-9 h-9 rounded-full object-cover border border-slate-200/80 shadow-xs shrink-0"
          />
          <span>{t.brandName}</span>
        </button>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label={t.primaryNavigation}
          className="hidden xl:flex items-center gap-5 text-sm font-medium text-slate-600"
        >
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`nav-link relative py-1 whitespace-nowrap shrink-0 transition-colors ${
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
        <div className="hidden xl:flex items-center gap-3 shrink-0">
          <div className="border-r border-slate-200 pr-3">
            <LanguageSwitcher
              language={language}
              label={t.languageLabel}
              onChange={setLanguage}
            />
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
        <div className="flex xl:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => openBookingModal()}
            className="min-h-11 max-w-[38vw] shrink rounded-lg bg-[#C59B27] px-2 py-1.5 text-center text-[11px] font-semibold leading-tight text-white"
          >
            {t.shortBookRoom}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? t.closeMenu : t.openMenu}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            className="p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </header>
      <div className="h-16 shrink-0" aria-hidden="true" />

      {/* Mobile Drawer */}
      {mobileMenuOpen && createPortal(
        <div className="mobile-nav-backdrop fixed inset-0 z-[60] xl:hidden">
          <button
            type="button"
            aria-label={t.closeMenu}
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 h-full w-full bg-slate-950/50"
          />
          <aside
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={t.mobileNavigation}
            className="mobile-nav-drawer absolute right-0 top-0 z-10 flex h-full w-[88vw] max-w-sm flex-col overflow-y-auto overscroll-contain bg-white px-5 pb-6 pt-5 shadow-2xl"
          >
            <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-4">
              <span className="font-serif text-xl font-bold text-[#0F3D3E]">{t.brandName}</span>
              <button
                type="button"
                aria-label={t.closeMenu}
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-700 transition-colors hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label={t.mobileNavigation} className="space-y-1">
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
                  className={`mobile-nav-link block min-h-12 w-full rounded-xl px-4 py-3 text-left text-base font-medium ${
                    currentPage === item.id
                      ? 'bg-[#0F3D3E] text-white'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="mt-5 border-t border-slate-200 pt-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-slate-600">{t.languageLabel}</p>
                <LanguageSwitcher
                  language={language}
                  label={t.languageLabel}
                  onChange={setLanguage}
                />
              </div>
            </div>

            <div className="mt-4 grid gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setLookupModalOpen(true);
                }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700"
              >
                <Search className="h-4 w-4" />
                {t.myBooking}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (currentUser) setViewMode('dashboard');
                  else setAuthModalOpen(true);
                }}
                className="min-h-12 rounded-xl bg-[#0F3D3E] px-4 text-sm font-semibold text-white"
              >
                {currentUser ? t.openDashboard : t.signIn}
              </button>
            </div>
          </aside>
        </div>,
        document.body
      )}
    </>
  );
}
