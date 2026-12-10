import React, { useState } from 'react';
import { Compass, Clock, CheckCircle2, Phone } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { HOTEL_IMAGES } from '../../data/initialData.ts';
import { HotelImage } from '../../components/common/HotelImage.tsx';

const HARAR_TOURS = [
  {
    title: 'Jugol Walled Old City & Historic Gates',
    duration: 'Half-Day Guided Walk (3.5 hrs)',
    distance: '10 min drive from Sumeya Hotel',
    image: HOTEL_IMAGES.jugolGate,
    description:
      'Enter through the monumental UNESCO World Heritage arches of Harar Jugol to explore 82 historic mosques, lively spice & textile markets, and centuries-old neighborhoods.',
  },
  {
    title: 'Evening Hyena Feeding Tradition',
    duration: 'Evening Excursion (7:00 PM – 8:30 PM)',
    distance: '12 min from Charleville Avenue',
    image: HOTEL_IMAGES.hyenaFeeding,
    description:
      'Witness Harar’s iconic nocturnal tradition outside the city walls as local guides feed wild spotted hyenas in a remarkable cultural ritual.',
  },
  {
    title: 'Harar Jugol Teal Alleyways & Cultural Walk',
    duration: 'Morning Heritage Tour (2.5 hrs)',
    distance: '10 min from Sumeya Hotel',
    image: HOTEL_IMAGES.jugolAlley,
    description:
      'Wander the vivid lime-washed teal and white alleyways of Jugol Old Town, traditional Harari courtyard homes, and historic Rimbaud heritage quarters.',
  },
];

export function ExploreHararPage() {
  const { settings, createTourInquiry, currentUser } = useApp();
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const [guestName, setGuestName] = useState(currentUser?.name || '');
  const [phoneOrEmail, setPhoneOrEmail] = useState(currentUser?.phone || '');
  const [tourTitle, setTourTitle] = useState(HARAR_TOURS[0].title);
  const [preferredDate, setPreferredDate] = useState(tomorrow);
  const [guestsCount, setGuestsCount] = useState(2);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    const res = await createTourInquiry({
      guestName,
      phoneOrEmail,
      tourTitle,
      preferredDate,
      guestsCount,
      notes,
    });
    setSubmitting(false);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Could not submit inquiry.' });
      return;
    }
    setNotes('');
    setFeedback({
      type: 'ok',
      text: `Tour request submitted! Our Harar local tours desk (${settings.toursPhone}) will confirm your guide shortly.`,
    });
  };

  return (
    <main className="bg-[#FAF8F5] min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold text-[#C59B27]">
            Concierge Excursions · {settings.toursPhone}
          </p>
          <h1 className="text-4xl font-serif font-bold text-[#0F3D3E]">
            Explore Historic Harar & Cultural Tours
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Stay comfortably along Charleville Avenue in Silase while our concierge connects you with vetted local guides fluent in English, Amharic, and Afaan Oromoo.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {HARAR_TOURS.map((tour) => (
            <article
              key={tour.title}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/3] overflow-hidden">
                  <HotelImage
                    src={tour.image}
                    alt={tour.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-2.5">
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#C59B27]" />
                    <span>{tour.duration}</span>
                  </p>
                  <h2 className="text-xl font-serif font-bold text-[#0F3D3E]">{tour.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{tour.description}</p>
                </div>
              </div>
              <div className="px-6 py-4 bg-[#FAF8F5]/70 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">{tour.distance}</span>
                <button
                  type="button"
                  onClick={() => setTourTitle(tour.title)}
                  className="font-semibold text-[#0F3D3E] hover:text-[#C59B27]"
                >
                  Select Tour ↓
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Tour Inquiry Form */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#C59B27]">
              <Compass className="w-4 h-4" />
              <span>Sumeya Concierge Desk</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#0F3D3E]">
              Request a Guided Harar Excursion
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              We coordinate private vehicles, licensed Jugol heritage guides, and coffee farm excursions directly from reception.
            </p>
            <div className="rounded-xl bg-[#FAF8F5] p-4 text-xs space-y-1">
              <p className="font-semibold text-[#0F3D3E] flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#C59B27]" />
                Direct Local Tours Desk: {settings.toursPhone}
              </p>
              <p className="text-slate-500">Available daily · English · Amharic · Afaan Oromoo</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-4">
            {feedback && (
              <div
                className={`rounded-xl px-4 py-3 text-xs border flex items-start gap-2 ${
                  feedback.type === 'ok'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {feedback.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
                <span>{feedback.text}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Guest Name
                </label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone or Email
                </label>
                <input
                  type="text"
                  required
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  placeholder="+251 ... or email"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Excursion
                </label>
                <select
                  value={tourTitle}
                  onChange={(e) => setTourTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {HARAR_TOURS.map((t) => (
                    <option key={t.title} value={t.title}>
                      {t.title}
                    </option>
                  ))}
                  <option value="Custom Full-Day Harar & Babile Tour">
                    Custom Full-Day Harar & Babile Tour
                  </option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Travelers
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={guestsCount}
                    onChange={(e) => setGuestsCount(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Language Preference or Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred guide language (English, Amharic, Afaan Oromoo) or special timing..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-[#0F3D3E] hover:bg-[#165253] text-white text-sm font-semibold disabled:opacity-50"
            >
              {submitting ? 'Submitting Request...' : 'Request Tour Booking'}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
