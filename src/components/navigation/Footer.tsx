import { MapPin, Phone, Mail, Clock, ShieldCheck, Facebook, Instagram, Linkedin } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import type { PublicPage } from '../../types/index.ts';

export function Footer() {
  const {
    settings,
    t,
    setCurrentPage,
    setViewMode,
    setAuthModalOpen,
    openBookingModal,
    setLookupModalOpen,
    currentUser,
  } = useApp();
  const footer = t.footer;

  const navigate = (page: PublicPage) => {
    setViewMode('public');
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0A292A] text-slate-100 border-t border-slate-700 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand & Harar Summary */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/images/hotel/sumeya-logo.png"
                alt={t.brandName}
                className="w-10 h-10 rounded-full object-cover border border-white/20 shrink-0"
              />
              <h3 className="text-2xl font-serif font-bold text-white">{t.brandName}</h3>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              {footer.description}
            </p>
            <div className="flex items-center gap-2 text-xs text-[#E2BE5B]">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{t.smokeFreeNotice}</span>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                aria-label={footer.facebook}
                onClick={() => navigate('contact')}
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#C59B27] text-slate-100 hover:text-white flex items-center justify-center transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label={footer.instagram}
                onClick={() => navigate('gallery')}
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#C59B27] text-slate-100 hover:text-white flex items-center justify-center transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label={footer.linkedin}
                onClick={() => navigate('about')}
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#C59B27] text-slate-100 hover:text-white flex items-center justify-center transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Hotel Navigation */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">{footer.exploreHotel}</h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: t.navHome, page: 'home' as PublicPage },
                { label: t.featuredTitle, page: 'rooms' as PublicPage },
                { label: t.servicesTitle, page: 'amenities' as PublicPage },
                { label: t.navDining, page: 'restaurant' as PublicPage },
                { label: t.navHarar, page: 'explore' as PublicPage },
                { label: t.navGallery, page: 'gallery' as PublicPage },
                { label: t.navAbout, page: 'about' as PublicPage },
              ].map((link) => (
                <li key={link.page}>
                  <button
                    type="button"
                    onClick={() => navigate(link.page)}
                    className="text-slate-200 hover:text-[#E2BE5B] transition-colors text-left"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Guest Services & Access */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">{footer.reservationsAndServices}</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => openBookingModal()}
                  className="text-slate-200 hover:text-[#E2BE5B] transition-colors text-left"
                >
                  {footer.reserveOnline}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setLookupModalOpen(true)}
                  className="text-slate-200 hover:text-[#E2BE5B] transition-colors text-left"
                >
                  {footer.checkOrModify}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (currentUser) setViewMode('dashboard');
                    else setAuthModalOpen(true);
                  }}
                  className="text-slate-200 hover:text-[#E2BE5B] transition-colors text-left"
                >
                  {currentUser ? t.openDashboard : t.signIn}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="text-slate-200 hover:text-[#E2BE5B] transition-colors text-left"
                >
                  {footer.corporateInquiries}
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & Location */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">{footer.locationAndReception}</h4>
            <div className="space-y-3 text-sm text-slate-200">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C59B27] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C59B27] shrink-0" />
                <span>{footer.reception}: {settings.receptionPhone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C59B27] shrink-0" />
                <span>{footer.reservationsTours}: {settings.toursPhone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C59B27] shrink-0" />
                <span>{settings.email}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#C59B27] shrink-0" />
                <span>{footer.checkIn} {settings.checkInTime} · {footer.checkOut} {settings.checkOutTime}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-200">
          <p>{footer.allRightsReserved.replace('{year}', String(new Date().getFullYear()))}</p>
          <p>
            {footer.ratesAndBenefits} · {t.home.facilityHighlights[0]} ·{' '}
            {t.home.facilityHighlights[1]}
          </p>
        </div>
      </div>
    </footer>
  );
}
