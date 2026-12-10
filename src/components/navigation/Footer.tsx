import { MapPin, Phone, Mail, Clock, ShieldCheck, Facebook, Instagram, Linkedin } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import type { PublicPage } from '../../types/index.ts';

export function Footer() {
  const { settings, setCurrentPage, setViewMode, setAuthModalOpen, openBookingModal, setLookupModalOpen, currentUser } = useApp();

  const navigate = (page: PublicPage) => {
    setViewMode('public');
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0A292A] text-slate-300 border-t border-slate-800 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand & Harar Summary */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/images/hotel/sumeya-logo.png"
                alt="Sumeya Hotel Emblem"
                className="w-10 h-10 rounded-full object-cover border border-white/20 shrink-0"
              />
              <h3 className="text-2xl font-serif font-bold text-white">{settings.hotelName}</h3>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Contemporary Ethiopian hospitality in the Silase commercial heart of Harar. Recognizable by our warm crimson-and-gold architecture, private balconies, and tranquil gated courtyard.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#E2BE5B]">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{settings.smokeFreePolicy}</span>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                aria-label="Sumeya Hotel Facebook"
                onClick={() => navigate('contact')}
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-[#C59B27] text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Sumeya Hotel Instagram"
                onClick={() => navigate('gallery')}
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-[#C59B27] text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Sumeya Hotel LinkedIn"
                onClick={() => navigate('about')}
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-[#C59B27] text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Hotel Navigation */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Explore the Hotel</h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home Overview', page: 'home' as PublicPage },
                { label: 'Rooms & Executive Suites', page: 'rooms' as PublicPage },
                { label: 'Facilities & Services', page: 'amenities' as PublicPage },
                { label: 'Restaurant & Room Service', page: 'restaurant' as PublicPage },
                { label: 'Harar Cultural Tours', page: 'explore' as PublicPage },
                { label: 'Photo Gallery', page: 'gallery' as PublicPage },
                { label: 'About Sumeya Hotel', page: 'about' as PublicPage },
              ].map((link) => (
                <li key={link.page}>
                  <button
                    type="button"
                    onClick={() => navigate(link.page)}
                    className="text-slate-400 hover:text-[#E2BE5B] transition-colors text-left"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Guest Services & Access */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Reservations &amp; Guest Services</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => openBookingModal()}
                  className="text-slate-300 hover:text-[#E2BE5B] transition-colors text-left"
                >
                  Reserve a Room Online
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setLookupModalOpen(true)}
                  className="text-slate-300 hover:text-[#E2BE5B] transition-colors text-left"
                >
                  Check or Modify Reservation
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (currentUser) setViewMode('dashboard');
                    else setAuthModalOpen(true);
                  }}
                  className="text-slate-300 hover:text-[#E2BE5B] transition-colors text-left"
                >
                  {currentUser ? 'My Account' : 'Guest & Staff Sign In'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="text-slate-400 hover:text-[#E2BE5B] transition-colors text-left"
                >
                  Corporate & Conference Inquiries
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & Location */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Location & Reception</h4>
            <div className="space-y-3 text-sm text-slate-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C59B27] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C59B27] shrink-0" />
                <span>Reception: {settings.receptionPhone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C59B27] shrink-0" />
                <span>Reservations & Tours: {settings.toursPhone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C59B27] shrink-0" />
                <span>{settings.email}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#C59B27] shrink-0" />
                <span>Check-in {settings.checkInTime} · Check-out {settings.checkOutTime}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Sumeya Hotel, Harar, Ethiopia. All rights reserved.</p>
          <p>Rates displayed in Ethiopian Birr (ETB) · Complimentary breakfast &amp; high-speed Wi-Fi included.</p>
        </div>
      </div>
    </footer>
  );
}
