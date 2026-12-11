import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  MapPin,
  Phone,
  Star,
  ArrowRight,
  Check,
  ShieldCheck,
  Wifi,
  Coffee,
  Car,
  Building2,
  Users,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { HOTEL_IMAGES } from '../../data/initialData.ts';
import { formatBirr } from '../../utils/bookingMath.ts';
import { getDateLocale } from '../../translations/index.ts';
import type { RoomCategoryId } from '../../types/index.ts';
import { HotelImage } from '../../components/common/HotelImage.tsx';

export function HomePage() {
  const {
    t,
    language,
    cms,
    settings,
    categories,
    rooms,
    services,
    offers,
    reviews,
    setCurrentPage,
    openBookingModal,
    setAuthModalOpen,
    currentUser,
    setViewMode,
  } = useApp();

  const today = new Date();
  const tomorrow = new Date(today.getTime() + 86400000).toISOString().slice(0, 10);
  const plusThree = new Date(today.getTime() + 86400000 * 3).toISOString().slice(0, 10);

  const [searchCheckIn, setSearchCheckIn] = useState(tomorrow);
  const [searchCheckOut, setSearchCheckOut] = useState(plusThree);
  const [searchGuests, setSearchGuests] = useState(2);
  const [searchCategory, setSearchCategory] = useState<RoomCategoryId | 'all'>('all');
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;

    const elements = root.querySelectorAll<HTMLElement>('[data-scroll-reveal]');
    elements.forEach((element) => {
      const parent = element.parentElement;
      if (parent?.hasAttribute('data-reveal-stagger')) {
        const siblings = Array.from(parent.children).filter((child) =>
          child.hasAttribute('data-scroll-reveal')
        );
        element.style.setProperty('--reveal-delay', `${siblings.indexOf(element) * 90}ms`);
      }
      element.classList.add('scroll-reveal-ready');
    });

    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            currentObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    openBookingModal({
      checkIn: searchCheckIn,
      checkOut: searchCheckOut,
      guests: searchGuests,
      categoryId: searchCategory,
    });
  };

  const featuredCategories = categories;
  const topServices = services.slice(0, 6);
  const home = t.home;
  const dateFormatter = new Intl.DateTimeFormat(getDateLocale(language), { dateStyle: 'medium' });
  const aboutHeading = language === 'en' ? cms.aboutHeading : home.aboutHeading;
  const aboutSummary = language === 'en' ? cms.aboutSummary : home.aboutSummary;
  const packagesSummary = language === 'en' ? cms.specialOfferBanner : home.packagesSummary;

  return (
    <main ref={mainRef} className="bg-[#FAF8F5] text-[#0F3D3E]">
      {/* 1. HERO SECTION */}
      <section className="hero-section relative isolate overflow-hidden text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-20 bg-cover bg-center"
          style={{ backgroundImage: `url("${HOTEL_IMAGES.exterior}")` }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#071E1F]/50 via-[#071E1F]/20 to-[#071E1F]/5"
        />

        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
          <div className="max-w-2xl space-y-5" data-scroll-reveal>
            <p className="text-xs sm:text-sm font-semibold text-[#F2D77E] tracking-wide">
              {home.heroLocation}
            </p>

            <h1 className="font-serif font-bold text-4xl sm:text-5xl lg:text-6xl leading-[1.1] tracking-tight text-white">
              {home.heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-white leading-relaxed max-w-xl">
              {home.heroSubtitle}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="interactive-lift inline-flex min-h-12 items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#C59B27] hover:bg-[#AD861E] text-white font-semibold text-sm shadow-sm"
              >
                <Calendar className="w-4 h-4" />
                <span>{t.bookRoom}</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage('rooms')}
                className="interactive-lift inline-flex min-h-12 items-center justify-center gap-2 px-6 py-3 rounded-xl border border-white/70 hover:border-white hover:bg-white/10 text-white font-semibold text-sm"
              >
                <span>{t.exploreRooms}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#FAF8F5] px-4 py-6 sm:px-6 lg:px-8" data-scroll-reveal>
        <form
          onSubmit={handleHeroSearch}
          className="booking-search max-w-7xl mx-auto bg-white text-[#0F3D3E] rounded-2xl p-4 sm:p-5 shadow-lg border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.checkInLabel}
            </label>
            <input
              type="date"
              required
              value={searchCheckIn}
              onChange={(e) => setSearchCheckIn(e.target.value)}
              className="booking-search-field w-full min-h-12 px-3.5 py-3 rounded-xl border border-slate-300 text-sm tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.checkOutLabel}
            </label>
            <input
              type="date"
              required
              value={searchCheckOut}
              onChange={(e) => setSearchCheckOut(e.target.value)}
              className="booking-search-field w-full min-h-12 px-3.5 py-3 rounded-xl border border-slate-300 text-sm tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.guestsLabel}
            </label>
            <select
              value={searchGuests}
              onChange={(e) => setSearchGuests(Number(e.target.value))}
              className="booking-search-field w-full min-h-12 px-3.5 py-3 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {[1, 2, 3].map((num) => (
                <option key={num} value={num}>
                  {num} {num > 1 ? home.guests : home.guest}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              {t.roomTypeLabel}
            </label>
            <select
              value={searchCategory}
              onChange={(e) => setSearchCategory(e.target.value as RoomCategoryId | 'all')}
              className="booking-search-field w-full min-h-12 px-3.5 py-3 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="all">{t.allCategories}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {language === 'en' ? c.name : home.roomCategories[c.id]?.name ?? c.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="interactive-lift w-full min-h-12 py-3 px-4 rounded-xl bg-[#0F3D3E] hover:bg-[#165253] text-white font-semibold text-sm"
          >
            {t.searchRooms}
          </button>
        </form>
      </section>

      {/* 2. FEATURED ACCOMMODATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16" data-scroll-reveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold text-[#C59B27] tracking-wide">
              {home.accommodationsKicker}
            </p>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#0F3D3E] mt-1">
              {t.featuredTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCurrentPage('rooms')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D3E] hover:text-[#C59B27] transition-colors self-start sm:self-auto"
          >
            <span>{home.compareCategories}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7" data-reveal-stagger>
          {featuredCategories.map((cat) => {
            const availUnits = rooms.filter(
              (r) => r.categoryId === cat.id && r.status === 'available'
            ).length;
            const roomCopy = language === 'en' ? cat : home.roomCategories[cat.id] ?? cat;

            return (
              <article
                key={cat.id}
                data-scroll-reveal
                className="interactive-card bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col hover:border-[#C59B27]/70 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                  <HotelImage
                    src={cat.image}
                    alt={roomCopy.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div>
                    <p className="text-xs text-slate-500">
                      {roomCopy.bedConfig} · {cat.sizeSqm} {home.squareMeters} · {home.maxGuests}{' '}
                      {cat.maxGuests} {cat.maxGuests === 1 ? home.guest : home.guests}
                    </p>
                    <h3 className="text-xl font-serif font-bold text-[#0F3D3E] mt-1.5">
                      {roomCopy.name}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      {roomCopy.tagline}
                    </p>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-slate-100">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="font-mono text-xl font-bold text-[#0F3D3E] tabular-nums">
                          {formatBirr(cat.baseRateETB)}
                        </span>
                        <span className="text-xs text-slate-500 ml-1">/ {t.perNight}</span>
                      </div>
                      <span
                        className={`text-xs font-semibold ${
                          availUnits > 0 ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {availUnits > 0 ? `${availUnits} ${home.readyToday}` : home.checkDates}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openBookingModal({ categoryId: cat.id })}
                      className="w-full py-2.5 rounded-xl bg-[#0F3D3E] hover:bg-[#165253] text-white text-sm font-semibold transition-colors"
                    >
                      {home.book} {roomCopy.name}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. ABOUT OUR HOTEL */}
      <section className="bg-white border-y border-slate-200/80 py-16" data-scroll-reveal>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 min-h-[300px]" data-scroll-reveal>
            <HotelImage
              src={HOTEL_IMAGES.reception}
              alt={home.aboutImageAlt}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5" data-scroll-reveal>
            <p className="text-xs font-semibold text-[#C59B27]">
              {home.aboutEyebrow}
            </p>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#0F3D3E]">
              {aboutHeading}
            </h2>
            <p className="text-base text-[#1E293B] leading-relaxed">{aboutSummary}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-sm text-slate-700">
              {home.aboutHighlights.map((point) => (
                <div key={point} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#C59B27] shrink-0 mt-1" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setCurrentPage('about')}
                className="px-5 py-2.5 rounded-xl bg-[#0F3D3E] text-white text-sm font-semibold hover:bg-[#165253] transition-colors"
              >
                {home.readStory}
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage('gallery')}
                className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                {home.viewGallery}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SERVICES & FACILITIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16" data-scroll-reveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold text-[#C59B27]">
              {home.servicesEyebrow}
            </p>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#0F3D3E] mt-1">
              {t.servicesTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCurrentPage('amenities')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D3E] hover:text-[#C59B27]"
          >
            <span>{home.viewAllFacilities} {services.length} {home.facilities}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-reveal-stagger>
          {topServices.map((srv) => {
            const serviceCopy = language === 'en' ? srv : home.services[srv.id] ?? srv;
            return (
              <div
                key={srv.id}
                data-scroll-reveal
                className="interactive-card bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                  <HotelImage
                    src={srv.image}
                    alt={serviceCopy.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {serviceCopy.category} ·{' '}
                      {srv.complimentary
                        ? home.complimentaryForGuests
                        : srv.priceETB > 0
                          ? formatBirr(srv.priceETB)
                          : home.aLaCarteMenu}
                    </p>
                    <h3 className="text-lg font-serif font-bold text-[#0F3D3E] mt-1">
                      {serviceCopy.name}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      {serviceCopy.description}
                    </p>
                  </div>
                  <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                    {serviceCopy.schedule}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Highlight Icons Bar */}
        <div className="mt-8 bg-[#F2EFE9] rounded-2xl p-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-xs font-semibold text-[#0F3D3E]">
          <div className="flex items-center gap-2.5">
            <Coffee className="w-4 h-4 text-[#C59B27] shrink-0" />
            <span>{home.facilityHighlights[0]}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Wifi className="w-4 h-4 text-[#C59B27] shrink-0" />
            <span>{home.facilityHighlights[1]}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Car className="w-4 h-4 text-[#C59B27] shrink-0" />
            <span>{home.facilityHighlights[2]}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Building2 className="w-4 h-4 text-[#C59B27] shrink-0" />
            <span>{home.facilityHighlights[3]}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Utensils className="w-4 h-4 text-[#C59B27] shrink-0" />
            <span>{home.facilityHighlights[4]}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#C59B27] shrink-0" />
            <span>{home.facilityHighlights[5]}</span>
          </div>
        </div>
      </section>

      {/* 5. SPECIAL OFFERS & PACKAGES */}
      <section className="bg-[#0F3D3E] text-white py-16" data-scroll-reveal>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#E2BE5B]">{t.offersTitle}</p>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white mt-1">
                {home.packagesHeading}
              </h2>
            </div>
            <p className="text-sm text-slate-300 max-w-md">{packagesSummary}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" data-reveal-stagger>
            {offers.map((offer) => {
              const offerCopy = language === 'en' ? offer : home.offers[offer.id] ?? offer;
              const validUntil = dateFormatter.format(
                new Date(`${offer.validUntil}T00:00:00`)
              );
              return (
              <div
                key={offer.id}
                data-scroll-reveal
                className="interactive-card rounded-2xl bg-white/5 border border-white/15 p-6 flex flex-col justify-between space-y-5"
              >
                <div>
                  <p className="text-xs text-[#E2BE5B] font-medium">
                    {offerCopy.categoryTag} · {home.validUntil} {validUntil}
                  </p>
                  <h3 className="text-xl font-serif font-bold text-white mt-1.5">
                    {offerCopy.title}
                  </h3>
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                    {offerCopy.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400 block">{home.promoCode}</span>
                    <span className="font-mono font-bold text-base text-[#E2BE5B]">
                      {offer.code} ({offer.discountPercent}% {home.discountOff})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openBookingModal()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C59B27] hover:bg-[#AD861E] text-white text-xs font-semibold"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{home.applyOffer}</span>
                  </button>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. EXPLORE HARAR PREVIEW + GUEST TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16" data-scroll-reveal>
        {/* Explore Harar Banner */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 min-h-[280px]" data-scroll-reveal>
            <HotelImage
              src={HOTEL_IMAGES.jugolGate}
              alt={home.hararImageAlt}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center space-y-4" data-scroll-reveal>
            <p className="text-xs font-semibold text-[#C59B27]">
              {home.conciergeTours} · {settings.toursPhone}
            </p>
            <h2 className="text-3xl font-serif font-bold text-[#0F3D3E]">{t.hararTitle}</h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {home.hararDescription}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCurrentPage('explore')}
                className="px-5 py-2.5 rounded-xl bg-[#0F3D3E] text-white text-sm font-semibold hover:bg-[#165253]"
              >
                {home.hararGuide}
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage('restaurant')}
                className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50"
              >
                {home.restaurantMenu}
              </button>
            </div>
          </div>
        </div>

        {/* Testimonials */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#C59B27]">{home.verifiedFeedback}</p>
              <h2 className="text-3xl font-serif font-bold text-[#0F3D3E] mt-1">
                {t.reviewsTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                if (currentUser) setViewMode('dashboard');
                else setAuthModalOpen(true);
              }}
              className="text-sm font-semibold text-[#0F3D3E] hover:text-[#C59B27] self-start sm:self-auto"
            >
              {currentUser ? home.shareExperience : home.signInToRate}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" data-reveal-stagger>
            {reviews.slice(0, 3).map((rev) => {
              const reviewCopy = language === 'en' ? rev : home.reviews[rev.id] ?? rev;
              return (
                <div
                  key={rev.id}
                  data-scroll-reveal
                  className="interactive-card bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div
                      className="flex items-center gap-1 text-[#C59B27]"
                      aria-label={`${rev.rating} ${home.stars}`}
                    >
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-[#C59B27]" />
                      ))}
                    </div>
                    <h3 className="font-serif font-bold text-base text-[#0F3D3E] mt-3">
                      {reviewCopy.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      “{reviewCopy.comment}”
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 text-xs">
                    <p className="font-semibold text-[#0F3D3E]">{rev.guestName}</p>
                    <p className="text-slate-500">
                      {rev.guestLocation} · {reviewCopy.roomCategoryName}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. CONTACT & LOCATION BAND */}
      <section className="bg-[#F2EFE9] border-t border-slate-200 py-14" data-scroll-reveal>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-semibold text-[#C59B27]">{home.visitReception}</p>
            <h2 className="text-3xl font-serif font-bold text-[#0F3D3E]">{t.contactTitle}</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              {settings.address}. {home.contactDescriptionAfterAddress}
            </p>
          </div>

          <div className="grid w-full max-w-2xl grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-white rounded-xl border border-slate-200 px-5 py-4 text-sm">
              <span className="text-xs text-slate-500 block">{home.receptionLabel}</span>
              <span className="font-mono font-bold text-[#0F3D3E] tabular-nums inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#C59B27]" />
                {settings.receptionPhone}
              </span>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 px-5 py-4 text-sm">
              <span className="text-xs text-slate-500 block">{home.reservationsToursLabel}</span>
              <span className="font-mono font-bold text-[#0F3D3E] tabular-nums inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#C59B27]" />
                {settings.toursPhone}
              </span>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 px-5 py-4 text-sm">
              <span className="text-xs text-slate-500 block">{home.checkInOutLabel}</span>
              <span className="font-semibold text-[#0F3D3E]">
                {settings.checkInTime} / {settings.checkOutTime}
              </span>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 px-5 py-4 text-sm">
              <span className="text-xs text-slate-500 block">{home.propertyPolicy}</span>
              <span className="font-semibold text-[#0F3D3E]">{t.smokeFreeNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setCurrentPage('contact')}
              className="interactive-lift sm:col-span-2 min-h-12 px-5 py-3.5 rounded-xl bg-[#0F3D3E] text-white text-sm font-semibold hover:bg-[#165253]"
            >
              {home.directions}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
