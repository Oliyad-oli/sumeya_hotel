import { useState } from 'react';
import { HOTEL_IMAGES } from '../../data/initialData.ts';
import { HotelImage } from '../../components/common/HotelImage.tsx';

interface GalleryItem {
  title: string;
  category:
    | 'Exterior & Lobby'
    | 'Rooms & Baths'
    | 'Dining & Cafe'
    | 'Property & Views'
    | 'Harar Heritage';
  image: string;
  caption: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    title: 'Sumeya Hotel Main Exterior & Courtyard',
    category: 'Exterior & Lobby',
    image: HOTEL_IMAGES.exterior,
    caption:
      'Distinctive red-and-yellow multi-story facade with arched window awnings, palm trees, and gated front parking.',
  },
  {
    title: '24/7 Reception & Welcome Desk',
    category: 'Exterior & Lobby',
    image: HOTEL_IMAGES.reception,
    caption:
      'Wood-and-granite front reception counter welcoming travelers to Silase in English, Amharic, and Afaan Oromoo.',
  },
  {
    title: 'Official Sumeya Hotel Monogram',
    category: 'Exterior & Lobby',
    image: HOTEL_IMAGES.brandMark,
    caption: 'Signature crimson emblem representing Sumeya Hotel hospitality in Harar.',
  },
  {
    title: 'King / Executive Suite — King Bed',
    category: 'Rooms & Baths',
    image: HOTEL_IMAGES.kingBed,
    caption:
      'Spacious executive suite featuring a plush king bed, white cotton linens, patterned bed runner, and full drapes.',
  },
  {
    title: 'King / Executive Suite — Living & Workspace',
    category: 'Rooms & Baths',
    image: HOTEL_IMAGES.kingSuite,
    caption:
      'Sunlit window seating alcove paired with a full timber writing desk, rolling chair, wardrobe, and flat-screen TV.',
  },
  {
    title: 'Double / Twin Room — Twin Beds',
    category: 'Rooms & Baths',
    image: HOTEL_IMAGES.doubleBeds,
    caption:
      'Comfortable twin beds with padded headboards, ornate woven carpets, and warm natural light.',
  },
  {
    title: 'Double / Twin Room — Window Lounge',
    category: 'Rooms & Baths',
    image: HOTEL_IMAGES.doubleSeating,
    caption:
      'Quiet in-room table and cushioned armchair corner ideal for morning coffee or travel planning.',
  },
  {
    title: 'Standard Single Room — Study & Wardrobe',
    category: 'Rooms & Baths',
    image: HOTEL_IMAGES.singleRoomDesk,
    caption:
      'Practical solo layout featuring an executive study desk, mirror, mounted TV, and tall sliding closet.',
  },
  {
    title: 'Guest Room Sunny Window Corner',
    category: 'Rooms & Baths',
    image: HOTEL_IMAGES.roomWindowCorner,
    caption:
      'Two wooden armchairs beside a round coffee table with freshly pressed bath towels ready on arrival.',
  },
  {
    title: 'Suite Private Sitting Alcove',
    category: 'Rooms & Baths',
    image: HOTEL_IMAGES.roomSittingLounge,
    caption:
      'Private twin-armchair lounge nook with slatted hardwood table outside the en-suite bath.',
  },
  {
    title: 'Private Tiled En-Suite Bathroom',
    category: 'Rooms & Baths',
    image: HOTEL_IMAGES.bathroom,
    caption:
      'Spotless ceramic-tiled guest bathroom featuring mosaic mirror, pedestal basin, and enclosed shower.',
  },
  {
    title: 'Enclosed Multi-Jet Steam Shower Cabin',
    category: 'Rooms & Baths',
    image: HOTEL_IMAGES.steamShower,
    caption:
      'Tinted glass multi-jet shower and steam cabin available in upgraded private bathrooms.',
  },
  {
    title: 'Sumeya On-Site Dining Hall',
    category: 'Dining & Cafe',
    image: HOTEL_IMAGES.restaurant,
    caption:
      'Warm tiled dining room furnished with upholstered chairs and draped tables for Ethiopian and international meals.',
  },
  {
    title: 'Lobby Espresso Bar & Cafe Lounge',
    category: 'Dining & Cafe',
    image: HOTEL_IMAGES.cafeLounge,
    caption:
      'In-house coffee counter with Italian espresso machine, pastry display, dual TVs, and lounge seating.',
  },
  {
    title: 'Ethiopian Macchiato & Cafe Service',
    category: 'Dining & Cafe',
    image: HOTEL_IMAGES.coffeeCup,
    caption:
      'Freshly layered espresso macchiato served on crystal glassware in the hotel cafe and room service.',
  },
  {
    title: 'Breakfast & Sandwiches Menu',
    category: 'Dining & Cafe',
    image: HOTEL_IMAGES.menuCard,
    caption:
      'Official restaurant menu featuring morning chachapsa, honey fatira, fresh eggs, and toasted sandwiches.',
  },
  {
    title: 'Traditional Harari Majlis Lounge',
    category: 'Property & Views',
    image: HOTEL_IMAGES.majlisLounge,
    caption:
      'Spacious cushioned Ethiopian-style social and family suite with panoramic floor seating and wall TV.',
  },
  {
    title: 'Third-Floor Corridor & Room Doors',
    category: 'Property & Views',
    image: HOTEL_IMAGES.upperWing,
    caption:
      'Bright upper guest wing showcasing dark timber guest doors, Room 304–307 signage, and polished tile floors.',
  },
  {
    title: 'Gleaming Guest Floor Hallway',
    category: 'Property & Views',
    image: HOTEL_IMAGES.corridor,
    caption:
      'Recessed ceiling lighting along spotless marble-tiled accommodation corridors.',
  },
  {
    title: 'Granite Interior Staircase',
    category: 'Property & Views',
    image: HOTEL_IMAGES.stairwell,
    caption:
      'Polished granite stairwell ascending toward upper-story rooms with electronic keycard access.',
  },
  {
    title: 'On-Floor Wireless Router Infrastructure',
    category: 'Property & Views',
    image: HOTEL_IMAGES.wifiRouter,
    caption:
      'Dedicated corridor Wi-Fi access points delivering complimentary internet across guest wings.',
  },
  {
    title: 'Panoramic View Across Silase & Harar',
    category: 'Property & Views',
    image: HOTEL_IMAGES.hararView,
    caption:
      'Elevated rooftop perspective overlooking Harar hills, red-and-green rooftops, and green surroundings.',
  },
  {
    title: 'Historic Harar Jugol Heritage Gate',
    category: 'Harar Heritage',
    image: HOTEL_IMAGES.jugolGate,
    caption:
      'Iconic entrance monument welcoming visitors to the UNESCO-listed Jugol Walled Old City.',
  },
  {
    title: 'Harar Jugol Painted Alleyways',
    category: 'Harar Heritage',
    image: HOTEL_IMAGES.jugolAlley,
    caption:
      'Signature lime-washed teal and white historic lanes minutes from Charleville Avenue.',
  },
  {
    title: 'Evening Hyena Feeding Tradition',
    category: 'Harar Heritage',
    image: HOTEL_IMAGES.hyenaFeeding,
    caption:
      'Harar’s celebrated nighttime cultural gathering arranged through Sumeya Hotel tours desk.',
  },
];

export function GalleryPage() {
  const [filter, setFilter] = useState<'All' | GalleryItem['category']>('All');
  const categories: ('All' | GalleryItem['category'])[] = [
    'All',
    'Exterior & Lobby',
    'Rooms & Baths',
    'Dining & Cafe',
    'Property & Views',
    'Harar Heritage',
  ];

  const items = GALLERY_ITEMS.filter((item) =>
    filter === 'All' ? true : item.category === filter
  );

  return (
    <main className="bg-[#FAF8F5] min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold text-[#C59B27]">
              Real Property Photography · {GALLERY_ITEMS.length} Photos
            </p>
            <h1 className="text-4xl font-serif font-bold text-[#0F3D3E] mt-1">
              Sumeya Hotel & Harar Gallery
            </h1>
          </div>
          <div className="flex flex-wrap gap-1.5 p-1 bg-white border border-slate-200 rounded-xl">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  filter === cat
                    ? 'bg-[#0F3D3E] text-white'
                    : 'text-slate-600 hover:text-[#0F3D3E]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <figure
              key={item.image}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
            >
              <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                <HotelImage
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
              <figcaption className="p-4 space-y-1">
                <p className="text-xs text-[#C59B27] font-semibold">{item.category}</p>
                <h2 className="font-serif font-bold text-base text-[#0F3D3E]">{item.title}</h2>
                <p className="text-xs text-slate-600">{item.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </main>
  );
}
