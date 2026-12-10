import { useState } from 'react';
import { Check, Users, Maximize2, Calendar, Eye } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { formatBirr } from '../../utils/bookingMath.ts';
import { HotelImage } from '../../components/common/HotelImage.tsx';
import type { RoomCategory } from '../../types/index.ts';

export function RoomsPage() {
  const { categories, rooms, openBookingModal, settings } = useApp();
  const [guestFilter, setGuestFilter] = useState<'all' | '1' | '2+'>('all');
  const [balconyOnly, setBalconyOnly] = useState(false);
  const [detailCategory, setDetailCategory] = useState<RoomCategory | null>(null);
  const [activeGalleryPhoto, setActiveGalleryPhoto] = useState<string>('');

  const filtered = categories.filter((cat) => {
    if (guestFilter === '1' && cat.maxGuests < 1) return false;
    if (guestFilter === '2+' && cat.maxGuests < 2) return false;
    if (balconyOnly && !cat.balconyIncluded) return false;
    return true;
  });

  return (
    <main className="bg-[#FAF8F5] min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold text-[#C59B27]">
              Accommodations · Check-in {settings.checkInTime} / Check-out {settings.checkOutTime}
            </p>
            <h1 className="text-4xl font-serif font-bold text-[#0F3D3E] mt-1">
              Rooms & Executive Suites
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
              Every category features private bathrooms, comfortable furnishings, complimentary Ethiopian breakfast, high-speed Wi-Fi, and 100% smoke-free indoor air.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
              {[
                { id: 'all' as const, label: 'All Rooms' },
                { id: '1' as const, label: 'Solo (1+)' },
                { id: '2+' as const, label: 'Double / Group (2+)' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setGuestFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    guestFilter === tab.id
                      ? 'bg-[#0F3D3E] text-white'
                      : 'text-slate-600 hover:text-[#0F3D3E]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setBalconyOnly((v) => !v)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                balconyOnly
                  ? 'bg-[#C59B27] border-[#C59B27] text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              Balcony Included
            </button>
          </div>
        </div>

        <div className="space-y-8">
          {filtered.map((cat) => {
            const catRooms = rooms.filter((r) => r.categoryId === cat.id);
            const openToday = catRooms.filter((r) => r.status === 'available').length;

            return (
              <article
                key={cat.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
              >
                <div className="lg:col-span-5 min-h-[260px]">
                  <HotelImage
                    src={cat.image}
                    alt={`${cat.name} interior at Sumeya Hotel`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-500">
                        {cat.bedConfig} · {cat.sizeSqm} sqm · {openToday} of {catRooms.length} units available today
                      </p>
                      <span className="font-mono text-xl font-bold text-[#0F3D3E] tabular-nums">
                        {formatBirr(cat.baseRateETB)}{' '}
                        <span className="text-xs font-sans font-normal text-slate-500">/ night</span>
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#0F3D3E] mt-2">
                      {cat.name}
                    </h2>
                    <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                      {cat.description}
                    </p>

                    <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs text-slate-700">
                      {cat.amenities.map((item) => (
                        <div key={item} className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-[#C59B27] shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" /> Up to {cat.maxGuests} guest(s)
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Maximize2 className="w-3.5 h-3.5" /> {cat.sizeSqm} sqm
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setDetailCategory(cat);
                          setActiveGalleryPhoto(cat.image);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Room Specs</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openBookingModal({ categoryId: cat.id })}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0F3D3E] hover:bg-[#165253] text-white text-xs font-semibold"
                      >
                        <Calendar className="w-3.5 h-3.5 text-[#E2BE5B]" />
                        <span>Book This Room</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Room Details Spec Modal */}
      {detailCategory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden border border-slate-200 shadow-2xl">
            <div className="aspect-[16/9] overflow-hidden bg-slate-100">
              <HotelImage
                src={activeGalleryPhoto || detailCategory.image}
                alt={`${detailCategory.name} gallery view`}
                className="w-full h-full object-cover"
              />
            </div>
            {detailCategory.gallery.length > 1 && (
              <div className="px-6 pt-3 flex gap-2 overflow-x-auto">
                {detailCategory.gallery.map((photoUrl, idx) => (
                  <button
                    key={photoUrl}
                    type="button"
                    aria-label={`View ${detailCategory.name} photo ${idx + 1}`}
                    onClick={() => setActiveGalleryPhoto(photoUrl)}
                    className={`w-16 h-12 rounded-lg overflow-hidden border-2 shrink-0 transition-colors ${
                      (activeGalleryPhoto || detailCategory.image) === photoUrl
                        ? 'border-[#C59B27]'
                        : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <HotelImage
                      src={photoUrl}
                      alt={`${detailCategory.name} view ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
            <div className="p-6 space-y-4">
              <div className="flex items-baseline justify-between">
                <h3 className="text-2xl font-serif font-bold text-[#0F3D3E]">
                  {detailCategory.name}
                </h3>
                <span className="font-mono font-bold text-lg text-[#C59B27] tabular-nums">
                  {formatBirr(detailCategory.baseRateETB)}/night
                </span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{detailCategory.description}</p>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 bg-[#FAF8F5] p-4 rounded-xl">
                {detailCategory.amenities.map((a) => (
                  <div key={a} className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#C59B27]" />
                    <span>{a}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDetailCategory(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = detailCategory.id;
                    setDetailCategory(null);
                    openBookingModal({ categoryId: id });
                  }}
                  className="px-5 py-2 rounded-xl bg-[#0F3D3E] text-white text-xs font-semibold"
                >
                  Reserve Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
