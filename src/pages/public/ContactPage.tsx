import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, CheckCircle2, ChevronDown } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';

const FAQS = [
  {
    q: 'What are standard check-in and check-out times?',
    a: 'Check-in begins at 2:00 PM and check-out is by 11:00 AM. Early check-in or late check-out may be requested through reception subject to room readiness.',
  },
  {
    q: 'Do you provide airport transportation from Dire Dawa?',
    a: 'Yes. We arrange private sedans and group vehicles between Dire Dawa International Airport (DIR) and Sumeya Hotel. Add your flight time when booking or contact reception.',
  },
  {
    q: 'Is smoking permitted inside guest rooms or balconies?',
    a: 'Sumeya Hotel is a strictly 100% smoke-free indoor property to preserve fresh air quality across all suites and corridors.',
  },
  {
    q: 'Which payment methods are accepted at the cashier desk?',
    a: 'Our front-desk cashiers accept Telebirr, CBE Birr, bank transfers, Ethiopian Birr (ETB) cash, and card/POS settlements, issuing itemized printed receipts.',
  },
];

export function ContactPage() {
  const { settings, submitContactInquiry, currentUser } = useApp();
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    const res = await submitContactInquiry({ name, email, phone, subject, message });
    setSubmitting(false);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Could not send message.' });
      return;
    }
    setSubject('');
    setMessage('');
    setFeedback({
      type: 'ok',
      text: 'Thank you! Your inquiry has been received by our Harar reception and management team.',
    });
  };

  return (
    <main className="bg-[#FAF8F5] min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div>
          <p className="text-xs font-semibold text-[#C59B27]">24/7 Multilingual Assistance</p>
          <h1 className="text-4xl font-serif font-bold text-[#0F3D3E] mt-1">
            Contact & Directions
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
            Reach out for group reservations, conference hall packages, airport pickup, or Harar guided tours.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-[#0F3D3E] text-white rounded-2xl p-7 space-y-5">
              <h2 className="text-2xl font-serif font-bold">Direct Hotel Contacts</h2>
              <div className="space-y-4 text-sm text-slate-300">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#E2BE5B] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Location</p>
                    <p>{settings.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#E2BE5B] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Reception & Front Desk</p>
                    <p className="font-mono tabular-nums">{settings.receptionPhone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#E2BE5B] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Reservations & Local Tours</p>
                    <p className="font-mono tabular-nums">{settings.toursPhone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#E2BE5B] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Reservations Email</p>
                    <p>{settings.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#E2BE5B] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Standard Hours</p>
                    <p>
                      Check-in {settings.checkInTime} · Check-out {settings.checkOutTime}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* FAQ Accordion */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <h3 className="text-lg font-serif font-bold text-[#0F3D3E]">
                Frequently Asked Questions
              </h3>
              <div className="divide-y divide-slate-100">
                {FAQS.map((faq, idx) => {
                  const open = openFaq === idx;
                  return (
                    <div key={faq.q} className="py-3">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(open ? null : idx)}
                        className="w-full flex items-center justify-between text-left text-xs sm:text-sm font-semibold text-[#0F3D3E]"
                      >
                        <span>{faq.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 transition-transform ${
                            open ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {open && <p className="mt-2 text-xs text-slate-600 leading-relaxed">{faq.a}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Inquiry Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
            <h2 className="text-2xl font-serif font-bold text-[#0F3D3E] mb-1">
              Send a Direct Inquiry
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              Our management and events desk responds promptly to corporate, conference, and room inquiries.
            </p>

            {feedback && (
              <div
                className={`mb-5 rounded-xl px-4 py-3 text-xs border flex items-start gap-2 ${
                  feedback.type === 'ok'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {feedback.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
                <span>{feedback.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name or organization"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+251 ..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Subject
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Conference Room or Group Rate"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Message
                </label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share preferred dates, group size, or event requirements..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-xl bg-[#0F3D3E] hover:bg-[#165253] text-white text-sm font-semibold disabled:opacity-50"
              >
                {submitting ? 'Sending...' : 'Send Message to Reception'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
