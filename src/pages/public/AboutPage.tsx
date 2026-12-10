import { Check, ShieldCheck, Globe, Building2 } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { HOTEL_IMAGES } from '../../data/initialData.ts';
import { HotelImage } from '../../components/common/HotelImage.tsx';

export function AboutPage() {
  const { cms, settings, openBookingModal, setCurrentPage } = useApp();

  return (
    <main className="bg-[#FAF8F5] min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 space-y-5 flex flex-col justify-center">
            <p className="text-xs font-semibold text-[#C59B27]">
              Charleville Avenue · Silase Area, Harar
            </p>
            <h1 className="text-4xl font-serif font-bold text-[#0F3D3E]">
              {cms.aboutHeading}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">{cms.aboutSummary}</p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Situated cleanly between Harar’s modern commercial district and the timeless cultural quarters of Jugol, Sumeya Hotel welcomes business delegates, diplomatic missions, diaspora families, and international heritage travelers.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="px-5 py-2.5 rounded-xl bg-[#0F3D3E] text-white text-sm font-semibold hover:bg-[#165253]"
              >
                Reserve a Room
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage('rooms')}
                className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-white"
              >
                View Room Categories
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl overflow-hidden border border-slate-200 min-h-[280px] sm:col-span-2 aspect-[16/9]">
              <HotelImage
                src={HOTEL_IMAGES.exterior}
                alt="Sumeya Hotel multi-story red-and-yellow exterior and gated courtyard parking in Silase, Harar"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl overflow-hidden border border-slate-200 aspect-[4/3]">
              <HotelImage
                src={HOTEL_IMAGES.reception}
                alt="Sumeya Hotel wood and granite front reception welcome desk"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl overflow-hidden border border-slate-200 aspect-[4/3]">
              <HotelImage
                src={HOTEL_IMAGES.hararView}
                alt="Panoramic Harar skyline and lush hills viewed from Sumeya Hotel"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <Building2 className="w-6 h-6 text-[#C59B27]" />
            <h2 className="text-xl font-serif font-bold text-[#0F3D3E]">Architectural Identity</h2>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#C59B27] shrink-0 mt-0.5" />
                <span>Modern multi-story concrete architecture</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#C59B27] shrink-0 mt-0.5" />
                <span>Distinctive red-and-yellow Silase facade</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#C59B27] shrink-0 mt-0.5" />
                <span>Private guest balconies & gated front parking</span>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <ShieldCheck className="w-6 h-6 text-[#C59B27]" />
            <h2 className="text-xl font-serif font-bold text-[#0F3D3E]">Guest Standards & Policies</h2>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#C59B27] shrink-0 mt-0.5" />
                <span>Standard Check-in: {settings.checkInTime}</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#C59B27] shrink-0 mt-0.5" />
                <span>Standard Check-out: {settings.checkOutTime}</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#C59B27] shrink-0 mt-0.5" />
                <span>{settings.smokeFreePolicy}</span>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <Globe className="w-6 h-6 text-[#C59B27]" />
            <h2 className="text-xl font-serif font-bold text-[#0F3D3E]">Multilingual Hospitality</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Our reception, cashier, concierge, and restaurant teams proudly assist guests across three primary languages:
            </p>
            <p className="text-sm font-semibold text-[#0F3D3E]">
              English · Amharic (አማርኛ) · Afaan Oromoo
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
