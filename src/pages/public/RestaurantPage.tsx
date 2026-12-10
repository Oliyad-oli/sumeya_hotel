import React, { useState } from 'react';
import { UtensilsCrossed, Plus, Minus, CheckCircle2, ShoppingBag } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { HOTEL_IMAGES } from '../../data/initialData.ts';
import { formatBirr } from '../../utils/bookingMath.ts';
import { HotelImage } from '../../components/common/HotelImage.tsx';

export function RestaurantPage() {
  const { menu, createRestaurantOrder, currentUser } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [guestName, setGuestName] = useState(currentUser?.name || '');
  const [roomNumber, setRoomNumber] = useState('');
  const [deliveryType, setDeliveryType] = useState<'Room Service' | 'Restaurant Table'>('Room Service');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const categories = ['All', 'Breakfast', 'Ethiopian Classics', 'Continental', 'Beverages & Coffee'];
  const filteredMenu = menu.filter((m) =>
    selectedCategory === 'All' ? true : m.category === selectedCategory
  );

  const adjustQty = (itemId: string, delta: number) => {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[itemId] || 0) + delta);
      return { ...prev, [itemId]: next };
    });
  };

  const selectedItems = menu
    .filter((m) => (quantities[m.id] || 0) > 0)
    .map((m) => ({
      itemId: m.id,
      name: m.name,
      quantity: quantities[m.id] || 0,
      unitPriceETB: m.priceETB,
    }));

  const orderTotal = selectedItems.reduce((sum, i) => sum + i.quantity * i.unitPriceETB, 0);

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (selectedItems.length === 0) {
      setFeedback({ type: 'err', text: 'Select at least one dish before placing an order.' });
      return;
    }
    setSubmitting(true);
    const res = await createRestaurantOrder({
      guestName,
      roomNumber,
      deliveryType,
      items: selectedItems.map((i) => ({ itemId: i.itemId, quantity: i.quantity })),
      notes,
    });
    setSubmitting(false);
    if (!res.ok || !res.order) {
      setFeedback({ type: 'err', text: res.error || 'Could not place order.' });
      return;
    }
    setQuantities({});
    setNotes('');
    setFeedback({
      type: 'ok',
      text: `Order ${res.order.orderNumber} received by Sumeya Kitchen (${formatBirr(res.order.totalETB)}).`,
    });
  };

  return (
    <main className="bg-[#FAF8F5] min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Hero Banner */}
        <div className="bg-[#0F3D3E] text-white rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center space-y-4">
            <p className="text-xs font-semibold text-[#E2BE5B]">
              Sumeya Restaurant & In-Room Dining
            </p>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold">
              Harari Cuisine, Ethiopian Coffee & International Classics
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Enjoy complimentary traditional breakfast each morning or order freshly prepared Harari dishes and espresso beverages directly to your room or private balcony.
            </p>
          </div>
          <div className="lg:col-span-5 min-h-[240px]">
            <HotelImage
              src={HOTEL_IMAGES.restaurant}
              alt="Sumeya Hotel dining hall and Ethiopian hospitality"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Menu Catalog */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex flex-wrap gap-1.5 p-1 bg-white border border-slate-200 rounded-xl w-fit">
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {filteredMenu.map((item) => {
                const qty = quantities[item.id] || 0;
                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[16/10] overflow-hidden">
                        <HotelImage
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-5 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs text-slate-500">
                            {item.category}
                            {item.dietary ? ` · ${item.dietary}` : ''}
                          </p>
                          <span className="font-mono font-bold text-sm text-[#0F3D3E] tabular-nums shrink-0">
                            {formatBirr(item.priceETB)}
                          </span>
                        </div>
                        <h2 className="text-lg font-serif font-bold text-[#0F3D3E]">{item.name}</h2>
                        <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 bg-[#FAF8F5]/70 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-500">Quantity</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Decrease quantity for ${item.name}`}
                          onClick={() => adjustQty(item.id, -1)}
                          className="w-7 h-7 rounded-lg border border-slate-300 bg-white flex items-center justify-center hover:bg-slate-50"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono text-sm font-bold w-6 text-center tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity for ${item.name}`}
                          onClick={() => adjustQty(item.id, 1)}
                          className="w-7 h-7 rounded-lg bg-[#0F3D3E] text-white flex items-center justify-center hover:bg-[#165253]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Order Drawer */}
          <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 space-y-5 sticky top-24">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200">
              <ShoppingBag className="w-5 h-5 text-[#C59B27]" />
              <h2 className="text-lg font-serif font-bold text-[#0F3D3E]">
                Place Dining / Room Order
              </h2>
            </div>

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

            {selectedItems.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500 space-y-2">
                <UtensilsCrossed className="w-7 h-7 mx-auto text-slate-300" />
                <p>Use + buttons on menu items to build your order.</p>
              </div>
            ) : (
              <div className="space-y-2 text-xs border-b border-slate-200 pb-4">
                {selectedItems.map((i) => (
                  <div key={i.itemId} className="flex justify-between">
                    <span className="text-slate-700">
                      {i.quantity}× {i.name}
                    </span>
                    <span className="font-mono font-semibold tabular-nums">
                      {formatBirr(i.quantity * i.unitPriceETB)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between pt-2 font-bold text-sm text-[#0F3D3E]">
                  <span>Order Total</span>
                  <span className="font-mono tabular-nums">{formatBirr(orderTotal)}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleOrderSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Guest Name
                </label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Service Type
                  </label>
                  <select
                    value={deliveryType}
                    onChange={(e) =>
                      setDeliveryType(e.target.value as 'Room Service' | 'Restaurant Table')
                    }
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  >
                    <option value="Room Service">Room Service</option>
                    <option value="Restaurant Table">Restaurant Table</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Room # (optional)
                  </label>
                  <input
                    type="text"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    placeholder="e.g. 301"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Dietary / Spice Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional instructions"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-[#0F3D3E] hover:bg-[#165253] text-white text-xs font-semibold disabled:opacity-50"
              >
                {submitting ? 'Sending Order...' : 'Submit Kitchen Order'}
              </button>
            </form>
          </aside>
        </div>
      </div>
    </main>
  );
}
