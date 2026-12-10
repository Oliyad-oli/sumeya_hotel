import { useState } from 'react';
import { Calendar, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { formatBirr } from '../../utils/bookingMath.ts';
import type { ServiceCategory } from '../../types/index.ts';
import { HotelImage } from '../../components/common/HotelImage.tsx';

export function AmenitiesPage() {
  const { services, openBookingModal, setCurrentPage } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'All' | ServiceCategory>('All');

  const categories: ('All' | ServiceCategory)[] = [
    'All',
    'Dining',
    'Leisure',
    'Business',
    'Wellness',
    'Connectivity',
    'Transport',
  ];

  const filtered = services.filter((srv) =>
    selectedCategory === 'All' ? true : srv.category === selectedCategory
  );

  return (
    <main className="bg-[#FAF8F5] min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold text-[#C59B27]">
              Hospitality Services & Guest Conveniences
            </p>
            <h1 className="text-4xl font-serif font-bold text-[#0F3D3E] mt-1">
              Hotel Facilities & Services
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
              From our on-site restaurant and espresso coffee bar to high-speed Wi-Fi, traditional Harari lounge, and 24-hour guarded courtyard parking.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 bg-white border border-slate-200 rounded-xl">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#0F3D3E] text-white'
                    : 'text-slate-600 hover:text-[#0F3D3E]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((srv) => (
            <article
              key={srv.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                  <HotelImage
                    src={srv.image}
                    alt={srv.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-3">
                  <p className="text-xs font-medium text-slate-500">
                    {srv.category} ·{' '}
                    {srv.complimentary
                      ? 'Complimentary'
                      : srv.priceETB > 0
                      ? formatBirr(srv.priceETB)
                      : 'Menu / Quote Pricing'}
                  </p>
                  <h2 className="text-xl font-serif font-bold text-[#0F3D3E]">{srv.name}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{srv.description}</p>
                </div>
              </div>

              <div className="px-6 py-4 bg-[#FAF8F5]/70 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <Clock className="w-3.5 h-3.5 text-[#C59B27]" />
                  {srv.schedule}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    srv.category === 'Business' || srv.category === 'Transport'
                      ? setCurrentPage('contact')
                      : openBookingModal()
                  }
                  className="font-semibold text-[#0F3D3E] hover:text-[#C59B27]"
                >
                  {srv.category === 'Business' ? 'Inquire →' : 'Book Stay →'}
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="bg-[#0F3D3E] text-white rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-serif font-bold">
              Planning a Conference or Group Stay in Harar?
            </h2>
            <p className="text-sm text-slate-300 mt-1">
              Request customized catering, audio-visual setups, and airport shuttle packages for your delegation.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCurrentPage('contact')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C59B27] hover:bg-[#AD861E] text-white text-sm font-semibold shrink-0"
          >
            <Calendar className="w-4 h-4" />
            <span>Contact Event Desk</span>
          </button>
        </div>
      </div>
    </main>
  );
}
