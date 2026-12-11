import type { RoomCategoryId, SupportedLanguage } from '../types/index.ts';

interface RoomCardTranslation {
  name: string;
  tagline: string;
  bedConfig: string;
}

interface ServiceCardTranslation {
  name: string;
  category: string;
  description: string;
  schedule: string;
}

interface OfferCardTranslation {
  title: string;
  categoryTag: string;
  description: string;
}

interface ReviewCardTranslation {
  title: string;
  comment: string;
  roomCategoryName: string;
}

interface HomeTranslation {
  heroLocation: string;
  heroTitle: string;
  heroSubtitle: string;
  accommodationsKicker: string;
  compareCategories: string;
  maxGuests: string;
  guest: string;
  guests: string;
  squareMeters: string;
  readyToday: string;
  checkDates: string;
  book: string;
  aboutEyebrow: string;
  aboutHeading: string;
  aboutSummary: string;
  aboutImageAlt: string;
  aboutHighlights: [string, string, string, string];
  readStory: string;
  viewGallery: string;
  servicesEyebrow: string;
  viewAllFacilities: string;
  facilities: string;
  complimentaryForGuests: string;
  aLaCarteMenu: string;
  facilityHighlights: [string, string, string, string, string, string];
  packagesHeading: string;
  packagesSummary: string;
  validUntil: string;
  promoCode: string;
  discountOff: string;
  applyOffer: string;
  conciergeTours: string;
  hararImageAlt: string;
  hararDescription: string;
  hararGuide: string;
  restaurantMenu: string;
  verifiedFeedback: string;
  shareExperience: string;
  signInToRate: string;
  stars: string;
  visitReception: string;
  contactDescriptionAfterAddress: string;
  receptionLabel: string;
  reservationsToursLabel: string;
  checkInOutLabel: string;
  propertyPolicy: string;
  directions: string;
  roomCategories: Partial<Record<RoomCategoryId, RoomCardTranslation>>;
  services: Record<string, ServiceCardTranslation>;
  offers: Record<string, OfferCardTranslation>;
  reviews: Record<string, ReviewCardTranslation>;
}

interface FooterTranslation {
  description: string;
  exploreHotel: string;
  reservationsAndServices: string;
  reserveOnline: string;
  checkOrModify: string;
  corporateInquiries: string;
  locationAndReception: string;
  reception: string;
  reservationsTours: string;
  checkIn: string;
  checkOut: string;
  allRightsReserved: string;
  ratesAndBenefits: string;
  facebook: string;
  instagram: string;
  linkedin: string;
}

export interface TranslationPack {
  brandName: string;
  languageLabel: string;
  primaryNavigation: string;
  mobileNavigation: string;
  openMenu: string;
  closeMenu: string;
  shortBookRoom: string;
  navHome: string;
  navRooms: string;
  navServices: string;
  navDining: string;
  navHarar: string;
  navAbout: string;
  navGallery: string;
  navContact: string;
  bookRoom: string;
  exploreRooms: string;
  myBooking: string;
  signIn: string;
  openDashboard: string;
  checkInLabel: string;
  checkOutLabel: string;
  guestsLabel: string;
  roomTypeLabel: string;
  searchRooms: string;
  exploreServices: string;
  perNight: string;
  allCategories: string;
  featuredTitle: string;
  servicesTitle: string;
  offersTitle: string;
  reviewsTitle: string;
  hararTitle: string;
  contactTitle: string;
  smokeFreeNotice: string;
  home: HomeTranslation;
  footer: FooterTranslation;
}

export const TRANSLATIONS: Record<SupportedLanguage, TranslationPack> = {
  en: {
    brandName: 'Sumeya Hotel',
    languageLabel: 'Language',
    primaryNavigation: 'Primary navigation',
    mobileNavigation: 'Mobile navigation',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
    shortBookRoom: 'Book',
    navHome: 'Home',
    navRooms: 'Rooms',
    navServices: 'Services',
    navDining: 'Dining',
    navHarar: 'Explore Harar',
    navAbout: 'About',
    navGallery: 'Gallery',
    navContact: 'Contact',
    bookRoom: 'Book Your Stay',
    exploreRooms: 'Explore Rooms',
    myBooking: 'My Reservation',
    signIn: 'Guest & Staff Sign In',
    openDashboard: 'My Account',
    checkInLabel: 'Check-In (2:00 PM)',
    checkOutLabel: 'Check-Out (11:00 AM)',
    guestsLabel: 'Guests',
    roomTypeLabel: 'Room Category',
    searchRooms: 'Check Availability',
    exploreServices: 'Explore Services',
    perNight: 'per night',
    allCategories: 'All Categories',
    featuredTitle: 'Rooms & Executive Suites',
    servicesTitle: 'Guest Services & Amenities',
    offersTitle: 'Exclusive Packages & Seasonal Offers',
    reviewsTitle: 'Stories from Our Guests',
    hararTitle: 'Discover Historic Harar',
    contactTitle: 'Charleville Avenue, Silase',
    smokeFreeNotice: '100% Smoke-Free Property',
    home: {
      heroLocation: 'Charleville Avenue · Harar, Ethiopia',
      heroTitle: 'Welcome to Sumeya Hotel',
      heroSubtitle: 'Warm hospitality and timeless comfort in the heart of Harar.',
      accommodationsKicker: 'Accommodations · Complimentary Breakfast & Wi-Fi Included',
      compareCategories: 'Compare All Room Categories',
      maxGuests: 'Max',
      guest: 'guest',
      guests: 'guests',
      squareMeters: 'sqm',
      readyToday: 'ready today',
      checkDates: 'Check dates',
      book: 'Book',
      aboutEyebrow: 'Silase Landmark · Charleville Avenue',
      aboutHeading: 'Timeless Ethiopian Hospitality in the Heart of Harar',
      aboutSummary:
        'Recognized across Silase by our signature crimson-and-gold facade, tranquil gated courtyard, and sunlit private balconies, Sumeya Hotel welcomes every guest with genuine warmth and quiet elegance.',
      aboutImageAlt: 'Sumeya Hotel reception desk in Silase, Harar',
      aboutHighlights: [
        'Distinctive red-and-yellow multi-story facade',
        'Private guest balconies overlooking Silase',
        'Gated entrance & free front parking courtyard',
        '100% smoke-free indoor environment',
      ],
      readStory: 'Read Our Story',
      viewGallery: 'View Photo Gallery',
      servicesEyebrow: 'Hospitality & Business Facilities',
      viewAllFacilities: 'View All',
      facilities: 'Facilities',
      complimentaryForGuests: 'Complimentary for Guests',
      aLaCarteMenu: 'À La Carte Menu',
      facilityHighlights: [
        'Complimentary Breakfast',
        'Free High-Speed Wi-Fi',
        'Gated On-Site Parking',
        'Private Guest Balconies',
        'On-Site Restaurant',
        'Smoke-Free Property',
      ],
      packagesHeading: 'Direct Booking Benefits & Packages',
      packagesSummary:
        'Enjoy exclusive savings on extended stays and direct bookings, with complimentary morning breakfast included.',
      validUntil: 'Valid until',
      promoCode: 'Promo Code',
      discountOff: 'OFF',
      applyOffer: 'Apply Offer',
      conciergeTours: 'Concierge Tours',
      hararImageAlt: 'Historic gate leading into the walled city of Harar Jugol',
      hararDescription:
        'A short distance from UNESCO-listed Jugol, Arthur Rimbaud’s House, lively spice markets, and the traditional evening Hyena Gate. Our concierge can arrange trusted local guides.',
      hararGuide: 'Explore Harar Guide & Tours',
      restaurantMenu: 'Explore Restaurant Menu',
      verifiedFeedback: 'Verified Guest Feedback',
      shareExperience: 'Share Your Experience →',
      signInToRate: 'Sign In to Rate Your Stay →',
      stars: 'out of 5 stars',
      visitReception: 'Visit or Call Reception',
      contactDescriptionAfterAddress:
        'Our multilingual front desk assists in English, Amharic, and Afaan Oromoo.',
      receptionLabel: '24/7 Reception',
      reservationsToursLabel: 'Reservations & Tours',
      checkInOutLabel: 'Check-In / Check-Out',
      propertyPolicy: 'Property Policy',
      directions: 'Directions & Inquiry Form',
      roomCategories: {
        'standard-single': {
          name: 'Standard Single Room',
          tagline: 'A quiet courtyard retreat for solo travelers and visiting professionals',
          bedConfig: '1 Queen Bed',
        },
        'double-twin': {
          name: 'Double / Twin Room',
          tagline: 'Spacious twin or double room with cozy lounge seating',
          bedConfig: '2 Twin Beds or 1 Double Bed',
        },
        'king-executive': {
          name: 'King / Executive Suite',
          tagline: 'Top-floor panoramic suite with executive desk and lounge',
          bedConfig: '1 King Bed + Lounge Seating',
        },
      },
      services: {
        'srv-restaurant': {
          name: 'On-Site Restaurant & Dining Hall',
          category: 'Dining',
          description:
            'A welcoming dining hall serving traditional Harari and Ethiopian dishes, freshly made sandwiches, and evening meals.',
          schedule: 'Daily meal service · Ask reception for hours',
        },
        'srv-cafe': {
          name: 'Espresso Coffee Bar & Lounge',
          category: 'Leisure',
          description:
            'A relaxing lobby espresso bar and lounge serving freshly brewed Ethiopian coffee, pastries, and more.',
          schedule: 'Daily · Morning to evening',
        },
        'srv-wifi': {
          name: 'Free High-Speed Wi-Fi',
          category: 'Connectivity',
          description:
            'Wireless access throughout guest floors for remote work, video calls, and travel planning.',
          schedule: 'Complimentary · 24/7',
        },
        'srv-majlis': {
          name: 'Traditional Harari Majlis Group Lounge',
          category: 'Business',
          description:
            'A spacious Ethiopian-style lounge for family gatherings, cultural meetings, and group briefings.',
          schedule: 'By reservation at reception',
        },
        'srv-steam-bath': {
          name: 'Enclosed Multi-Jet Shower & Private Baths',
          category: 'Wellness',
          description:
            'Private tiled bathrooms with pedestal sinks and enclosed multi-jet showers in selected suites.',
          schedule: 'In-room feature · 24/7',
        },
        'srv-parking': {
          name: 'Free Gated On-Site Courtyard Parking',
          category: 'Transport',
          description:
            'Secure courtyard parking behind the gated Charleville Avenue entrance, with space for cars and tour vehicles.',
          schedule: 'Complimentary for guests · 24/7',
        },
      },
      offers: {
        'offer-harar10': {
          title: 'Harar Heritage Escape',
          categoryTag: 'Weekend & Cultural Stays',
          description:
            'Save 10% on stays of two or more nights, with priority concierge bookings for Jugol and Hyena Gate tours.',
        },
        'offer-exec15': {
          title: 'Executive Business Package',
          categoryTag: 'Corporate & Diplomatic',
          description:
            'Save 15% on King Executive Suites, with meeting lounge access and late 1:00 PM check-out.',
        },
        'offer-sumeya20': {
          title: 'Extended Stay Retreat',
          categoryTag: '5+ Night Stays',
          description:
            'Save 20% on stays of five nights or longer, with complimentary laundry pressing.',
        },
      },
      reviews: {
        'rev-1': {
          title: 'Spotless rooms and warm Harari hospitality',
          comment:
            'My third business trip to Harar and Sumeya Hotel remains unmatched. Fast Wi-Fi, an immaculate balcony suite, and an extraordinary traditional breakfast.',
          roomCategoryName: 'King / Executive Suite',
        },
        'rev-2': {
          title: 'A great base for exploring the walled city',
          comment:
            'Reception arranged a guided walk through historic alleyways and Rimbaud House, plus evening transport to Hyena Gate. The parking was safe and the hotel was quiet at night.',
          roomCategoryName: 'Double / Twin Room',
        },
        'rev-3': {
          title: 'A peaceful smoke-free hotel in Silase',
          comment:
            'Clean rooms, an attentive front desk, and quick Telebirr checkout with an itemized receipt. Conveniently close to Silase shops.',
          roomCategoryName: 'Standard Single Room',
        },
      },
    },
    footer: {
      description:
        'Contemporary Ethiopian hospitality in the heart of Silase, Harar, with private balconies and a tranquil gated courtyard.',
      exploreHotel: 'Explore the Hotel',
      reservationsAndServices: 'Reservations & Guest Services',
      reserveOnline: 'Reserve a Room Online',
      checkOrModify: 'Check or Modify Reservation',
      corporateInquiries: 'Corporate & Conference Inquiries',
      locationAndReception: 'Location & Reception',
      reception: 'Reception',
      reservationsTours: 'Reservations & Tours',
      checkIn: 'Check-in',
      checkOut: 'Check-out',
      allRightsReserved: '© {year} Sumeya Hotel, Harar, Ethiopia. All rights reserved.',
      ratesAndBenefits: 'Rates shown in Ethiopian Birr (ETB).',
      facebook: 'Sumeya Hotel on Facebook',
      instagram: 'Sumeya Hotel on Instagram',
      linkedin: 'Sumeya Hotel on LinkedIn',
    },
  },
  am: {
    brandName: 'ሱመያ ሆቴል',
    languageLabel: 'ቋንቋ',
    primaryNavigation: 'ዋና የመዳረሻ ምናሌ',
    mobileNavigation: 'የሞባይል የመዳረሻ ምናሌ',
    openMenu: 'የመዳረሻ ምናሌን ይክፈቱ',
    closeMenu: 'የመዳረሻ ምናሌን ዝጋ',
    shortBookRoom: 'ይያዙ',
    navHome: 'መነሻ',
    navRooms: 'ክፍሎች',
    navServices: 'አገልግሎቶች',
    navDining: 'ምግብ ቤት',
    navHarar: 'ሐረርን ይጎብኙ',
    navAbout: 'ስለ እኛ',
    navGallery: 'ምስሎች',
    navContact: 'ያግኙን',
    bookRoom: 'ቆይታዎን ይያዙ',
    exploreRooms: 'ክፍሎችን ይመልከቱ',
    myBooking: 'የቦታ ማስያዣዬ',
    signIn: 'የእንግዳና የሰራተኛ መግቢያ',
    openDashboard: 'መለያዬ',
    checkInLabel: 'መግቢያ (2:00 PM)',
    checkOutLabel: 'መውጫ (11:00 AM)',
    guestsLabel: 'እንግዶች',
    roomTypeLabel: 'የክፍል ዓይነት',
    searchRooms: 'ክፍል ይፈልጉ',
    exploreServices: 'አገልግሎቶችን ይመልከቱ',
    perNight: 'በአንድ ሌሊት',
    allCategories: 'ሁሉም ዓይነቶች',
    featuredTitle: 'ክፍሎችና የልዩ አገልግሎት ስዊቶች',
    servicesTitle: 'የእንግዳ አገልግሎቶችና መገልገያዎች',
    offersTitle: 'ልዩ ፓኬጆችና ወቅታዊ ቅናሾች',
    reviewsTitle: 'የእንግዶቻችን ተሞክሮ',
    hararTitle: 'ታሪካዊቷን ሐረር ይወቁ',
    contactTitle: 'ቻርልቪል ጎዳና፣ ስላሴ',
    smokeFreeNotice: 'ሆቴሉ ሙሉ በሙሉ ከጭስ ነፃ ነው',
    home: {
      heroLocation: 'ቻርልቪል ጎዳና · ሐረር፣ ኢትዮጵያ',
      heroTitle: 'እንኳን ወደ ሱመያ ሆቴል በደህና መጡ',
      heroSubtitle: 'በሐረር ልብ ውስጥ ሞቅ ያለ አቀባበልና ዘመን የማይሽረው ምቾት።',
      accommodationsKicker: 'ማረፊያ · ነፃ ቁርስና ዋይፋይ',
      compareCategories: 'ሁሉንም የክፍል ዓይነቶች ያወዳድሩ',
      maxGuests: 'ከፍተኛ',
      guest: 'እንግዳ',
      guests: 'እንግዶች',
      squareMeters: 'ካሬ ሜትር',
      readyToday: 'ዛሬ ዝግጁ',
      checkDates: 'ቀኖችን ይመልከቱ',
      book: 'ይያዙ',
      aboutEyebrow: 'የስላሴ ምልክት · ቻርልቪል ጎዳና',
      aboutHeading: 'በሐረር ልብ ውስጥ የኢትዮጵያ ሞቅ ያለ አቀባበል',
      aboutSummary:
        'በቀይና ወርቃማ ገጽታው፣ በተረጋጋው የተከለለ ግቢና በፀሐይ ብርሃን በሚሞሉ የግል በረንዳዎች የሚታወቀው ሱመያ ሆቴል እያንዳንዱን እንግዳ በእውነተኛ ሙቀት ይቀበላል።',
      aboutImageAlt: 'በስላሴ፣ ሐረር የሚገኘው የሱመያ ሆቴል መቀበያ',
      aboutHighlights: [
        'ልዩ ቀይና ቢጫ ባለብዙ ፎቅ ሕንፃ',
        'ስላሴን የሚመለከቱ የግል የእንግዳ በረንዳዎች',
        'የተከለለ መግቢያና ነፃ የግቢ ማቆሚያ',
        'በውስጥ ክፍሎች ሙሉ በሙሉ ከጭስ ነፃ',
      ],
      readStory: 'የሆቴሉን ታሪክ ያንብቡ',
      viewGallery: 'የፎቶ ማዕከሉን ይመልከቱ',
      servicesEyebrow: 'የእንግዳ አቀባበልና የንግድ መገልገያዎች',
      viewAllFacilities: 'ሁሉንም ይመልከቱ',
      facilities: 'መገልገያዎች',
      complimentaryForGuests: 'ለእንግዶች ነፃ',
      aLaCarteMenu: 'ከምናሌ ይዘዙ',
      facilityHighlights: [
        'ነፃ ቁርስ',
        'ነፃ ፈጣን ዋይፋይ',
        'የተከለለ የሆቴል ማቆሚያ',
        'የግል የእንግዳ በረንዳዎች',
        'በሆቴሉ ውስጥ ምግብ ቤት',
        'ከጭስ ነፃ ሆቴል',
      ],
      packagesHeading: 'ቀጥታ ቦታ ማስያዝ ጥቅሞችና ፓኬጆች',
      packagesSummary: 'ቀጥታ ቦታ ሲያስይዙ ለረጅም ቆይታ ልዩ ቅናሽና ነፃ የጠዋት ቁርስ ያግኙ።',
      validUntil: 'የሚያበቃበት ቀን',
      promoCode: 'የቅናሽ ኮድ',
      discountOff: 'ቅናሽ',
      applyOffer: 'ቅናሹን ይጠቀሙ',
      conciergeTours: 'የጉብኝት አገልግሎት',
      hararImageAlt: 'ወደ ታሪካዊው የሐረር ጁጎል ቅጥር ከተማ የሚያስገባ በር',
      hararDescription:
        'በዩኔስኮ የተመዘገበው ጁጎል፣ የአርተር ራምቦ ቤት፣ ባለቀለም የቅመም ገበያዎችና የምሽቱ የጅብ በር ወግ ከሆቴሉ ቅርብ ናቸው። የጉብኝት አገልግሎታችን ታማኝ የአካባቢ አስጎብኚዎችን ያዘጋጃል።',
      hararGuide: 'የሐረር መመሪያና ጉብኝቶች',
      restaurantMenu: 'የምግብ ቤቱን ምናሌ ይመልከቱ',
      verifiedFeedback: 'የተረጋገጠ የእንግዳ አስተያየት',
      shareExperience: 'ተሞክሮዎን ያጋሩ →',
      signInToRate: 'ቆይታዎን ለመገምገም ይግቡ →',
      stars: 'ከ5 ኮከቦች',
      visitReception: 'ይጎብኙ ወይም መቀበያውን ይደውሉ',
      contactDescriptionAfterAddress:
        'የቋንቋ ብዙ ችሎታ ያለው መቀበያችን በእንግሊዝኛ፣ በአማርኛና በአፋን ኦሮሞ ያግዛል።',
      receptionLabel: '24/7 መቀበያ',
      reservationsToursLabel: 'ቦታ ማስያዣና ጉብኝቶች',
      checkInOutLabel: 'መግቢያ / መውጫ',
      propertyPolicy: 'የሆቴሉ ፖሊሲ',
      directions: 'አቅጣጫና የጥያቄ ቅጽ',
      roomCategories: {
        'standard-single': {
          name: 'መደበኛ ነጠላ ክፍል',
          tagline: 'ለነጠላ ተጓዦችና ለሥራ ጉብኝት የሚመች ጸጥ ያለ ክፍል',
          bedConfig: '1 ኩዊን አልጋ',
        },
        'double-twin': {
          name: 'ድርብ / መንታ ክፍል',
          tagline: 'ምቹ መቀመጫ ያለው ሰፊ ድርብ ወይም መንታ ክፍል',
          bedConfig: '2 መንታ ወይም 1 ድርብ አልጋ',
        },
        'king-executive': {
          name: 'ኪንግ / የሥራ ስዊት',
          tagline: 'ከላይኛው ፎቅ የከተማ እይታ፣ የሥራ ጠረጴዛና መቀመጫ ያለው ስዊት',
          bedConfig: '1 ኪንግ አልጋና መቀመጫ',
        },
      },
      services: {
        'srv-restaurant': {
          name: 'በሆቴሉ ውስጥ ምግብ ቤትና የመመገቢያ አዳራሽ',
          category: 'ምግብ',
          description: 'ባህላዊ የሐረርና የኢትዮጵያ ምግቦች፣ ትኩስ ሳንድዊቾችና የምሽት ምግብ የሚቀርብበት ምቹ አዳራሽ።',
          schedule: 'በየቀኑ ምግብ ይቀርባል · ሰዓቱን መቀበያ ይጠይቁ',
        },
        'srv-cafe': {
          name: 'የኤስፕሬሶ ቡና ቤትና ላውንጅ',
          category: 'መዝናኛ',
          description: 'ትኩስ የኢትዮጵያ ቡናና ቂጣ የሚቀርብበት ምቹ የሎቢ ቡና ቤትና ላውንጅ።',
          schedule: 'በየቀኑ · ከጠዋት እስከ ምሽት',
        },
        'srv-wifi': {
          name: 'ነፃ ፈጣን ዋይፋይ',
          category: 'ግንኙነት',
          description: 'በሁሉም የእንግዳ ፎቆች ለሥራ፣ ለቪዲዮ ጥሪና ለጉዞ ዕቅድ የሚረዳ ዋይፋይ።',
          schedule: 'ነፃ · 24/7',
        },
        'srv-majlis': {
          name: 'ባህላዊ የሐረር መገናኛ ላውንጅ',
          category: 'ንግድ',
          description: 'ለቤተሰብ ስብሰባ፣ ለባህላዊ ውይይትና ለቡድን ስብሰባ የሚመች ሰፊ የኢትዮጵያ ዘይቤ ላውንጅ።',
          schedule: 'በቅድሚያ በመቀበያ ያስይዙ',
        },
        'srv-steam-bath': {
          name: 'የተዘጋ ባለብዙ ጄት ሻወርና የግል መታጠቢያ',
          category: 'ጤናና ደህንነት',
          description: 'በተመረጡ ስዊቶች ውስጥ ንጹህ የግል መታጠቢያና የተዘጋ ባለብዙ ጄት ሻወር ይገኛል።',
          schedule: 'በክፍሉ ውስጥ · 24/7',
        },
        'srv-parking': {
          name: 'ነፃ የተከለለ የግቢ ማቆሚያ',
          category: 'ትራንስፖርት',
          description: 'በቻርልቪል ጎዳና በር ውስጥ ለመኪናዎችና ለጉብኝት ተሽከርካሪዎች የሚሆን ደህንነቱ የተጠበቀ ማቆሚያ።',
          schedule: 'ለእንግዶች ነፃ · 24/7',
        },
      },
      offers: {
        'offer-harar10': {
          title: 'የሐረር ቅርስ ቆይታ',
          categoryTag: 'የሳምንት መጨረሻና ባህላዊ ቆይታ',
          description: 'ለ2 ሌሊትና ከዚያ በላይ 10% ቅናሽ፣ ከጁጎልና ከጅብ በር ጉብኝት ቅድሚያ ማስያዣ ጋር።',
        },
        'offer-exec15': {
          title: 'የሥራ ጉዞ ፓኬጅ',
          categoryTag: 'የድርጅትና የዲፕሎማቲክ ቆይታ',
          description: 'በኪንግ ስዊት 15% ቅናሽ፣ የስብሰባ ላውንጅ መጠቀምና እስከ 1:00 PM የመውጫ ሰዓት ጋር።',
        },
        'offer-sumeya20': {
          title: 'የረጅም ቆይታ ዕረፍት',
          categoryTag: 'ከ5 ሌሊት በላይ ቆይታ',
          description: 'ለአምስት ሌሊትና ከዚያ በላይ 20% ቅናሽና ነፃ የልብስ ብረት አገልግሎት።',
        },
      },
      reviews: {
        'rev-1': {
          title: 'ንጹህ ክፍሎችና ሞቅ ያለ የሐረር አቀባበል',
          comment: 'ለሦስተኛ ጊዜ ወደ ሐረር በሥራ ስመጣ ሱመያ ሆቴል ምርጥ ሆኖ ቀጥሏል። ፈጣን ዋይፋይ፣ ንጹህ በረንዳ ያለው ስዊትና ጣፋጭ ባህላዊ ቁርስ።',
          roomCategoryName: 'ኪንግ / የሥራ ስዊት',
        },
        'rev-2': {
          title: 'ቅጥር ከተማን ለመጎብኘት ምርጥ መነሻ',
          comment: 'መቀበያው በታሪካዊ መንገዶችና በራምቦ ቤት የሚያልፍ ጉብኝትና ወደ ጅብ በር የምሽት ትራንስፖርት አዘጋጀልን። ማቆሚያው ደህንነቱ የተጠበቀ ነው።',
          roomCategoryName: 'ድርብ / መንታ ክፍል',
        },
        'rev-3': {
          title: 'በስላሴ የሚገኝ ጸጥ ያለ ከጭስ ነፃ ሆቴል',
          comment: 'ንጹህ ክፍሎች፣ ትኩረት የሚሰጥ መቀበያና በቴሌብር ፈጣን ክፍያ። የስላሴ ሱቆችም በእግር ለመድረስ ቅርብ ናቸው።',
          roomCategoryName: 'መደበኛ ነጠላ ክፍል',
        },
      },
    },
    footer: {
      description:
        'በሐረር ስላሴ ልብ ውስጥ ዘመናዊ የኢትዮጵያ አቀባበል፣ የግል በረንዳዎችና የተረጋጋ የተከለለ ግቢ።',
      exploreHotel: 'ሆቴሉን ይመልከቱ',
      reservationsAndServices: 'ቦታ ማስያዣና የእንግዳ አገልግሎት',
      reserveOnline: 'ክፍል በመስመር ላይ ያስይዙ',
      checkOrModify: 'ቦታ ማስያዣን ይመልከቱ ወይም ያስተካክሉ',
      corporateInquiries: 'የድርጅትና የኮንፈረንስ ጥያቄዎች',
      locationAndReception: 'አድራሻና መቀበያ',
      reception: 'መቀበያ',
      reservationsTours: 'ቦታ ማስያዣና ጉብኝቶች',
      checkIn: 'መግቢያ',
      checkOut: 'መውጫ',
      allRightsReserved: '© {year} ሱመያ ሆቴል፣ ሐረር፣ ኢትዮጵያ። መብቱ በሕግ የተጠበቀ ነው።',
      ratesAndBenefits: 'ዋጋዎች በኢትዮጵያ ብር (ETB) ናቸው።',
      facebook: 'ሱመያ ሆቴል በፌስቡክ',
      instagram: 'ሱመያ ሆቴል በኢንስታግራም',
      linkedin: 'ሱመያ ሆቴል በሊንክድኢን',
    },
  },
  om: {
    brandName: 'Hoteela Sumeyaa',
    languageLabel: 'Afaan',
    primaryNavigation: 'Maqaa fuulaalee ijoo',
    mobileNavigation: 'Maqaa fuulaalee moobaayilaa',
    openMenu: 'Maqaa fuulaalee bani',
    closeMenu: 'Maqaa fuulaalee cufi',
    shortBookRoom: 'Ajajaa',
    navHome: 'Fuula Duraa',
    navRooms: 'Kutaawwan',
    navServices: 'Tajaajila',
    navDining: 'Nyaata',
    navHarar: 'Harar Daawwadhaa',
    navAbout: 'Waa’ee Keenya',
    navGallery: 'Suuraa',
    navContact: 'Nu Quunnamaa',
    bookRoom: 'Turtii Keessan Qabadhaa',
    exploreRooms: 'Kutaawwan Ilaalaa',
    myBooking: 'Galmee Koo',
    signIn: 'Seensa Keessummaa fi Hojjetaa',
    openDashboard: 'Herrega Koo',
    checkInLabel: 'Seensa (2:00 PM)',
    checkOutLabel: 'Ba’iinsa (11:00 AM)',
    guestsLabel: 'Keessummoota',
    roomTypeLabel: 'Gosa Kutaa',
    searchRooms: 'Kutaa Argachuu Mirkaneessaa',
    exploreServices: 'Tajaajila Ilaalaa',
    perNight: 'halkan tokkoof',
    allCategories: 'Gosa Hunda',
    featuredTitle: 'Kutaawwan fi Suwiitota Addaa',
    servicesTitle: 'Tajaajilaa fi Mijaa’ina Keessummaa',
    offersTitle: 'Paakeejjii Addaa fi Hir’ina Yeroo',
    reviewsTitle: 'Muuxannoo Keessummootaa',
    hararTitle: 'Harar Seena-qabeettii Beekaa',
    contactTitle: 'Daandii Chaarleviil, Silaasee',
    smokeFreeNotice: 'Hoteelli guutumaan guutuutti aara irraa bilisa',
    home: {
      heroLocation: 'Daandii Charleville · Harar, Itoophiyaa',
      heroTitle: 'Baga gara Hoteela Sumeyaa dhuftan',
      heroSubtitle: 'Giddugala Harar keessatti simannaa ho’aa fi mijaa’ina yeroo hin darbine.',
      accommodationsKicker: 'Manaa-bultii · Ciree fi Wi-Fi bilisaa',
      compareCategories: 'Gosa Kutaawwan Hunda Walbira Qabaa',
      maxGuests: 'Baay’ina',
      guest: 'keessummaa',
      guests: 'keessummoota',
      squareMeters: 'm²',
      readyToday: 'har’a qophaa’a',
      checkDates: 'Guyyoota Ilaalaa',
      book: 'Qabadhaa',
      aboutEyebrow: 'Mallattoo Silaasee · Daandii Charleville',
      aboutHeading: 'Giddugala Hararitti Simannaa Itoophiyaa Yeroo Hin Darbine',
      aboutSummary:
        'Fuula gamoo diimaa fi warqee, mooraa nageenya qabu, akkasumas baalkoonii dhuunfaa ifa aduu argatan irraa kan beekamu Hoteelli Sumeyaa keessummaa hunda simannaa dhugaa fi tasgabbiin keessummeessa.',
      aboutImageAlt: 'Iddoo simannaa Hoteela Sumeyaa, Silaasee, Harar',
      aboutHighlights: [
        'Gamoo darbii hedduu diimaa fi keelloo adda ta’e',
        'Baalkoonii dhuunfaa Silaasee ilaalu',
        'Karaa seensaa eegumsa qabu fi mooraa konkolaataa bilisaa',
        'Keessa hoteelaa guutumaan guutuutti aara irraa bilisa',
      ],
      readStory: 'Seenaa Keenya Dubbisaa',
      viewGallery: 'Suuraawwan Ilaalaa',
      servicesEyebrow: 'Tajaajila Keessummeessuu fi Mijaa’ina Hojii',
      viewAllFacilities: 'Hunda Ilaalaa',
      facilities: 'Mijaa’ina',
      complimentaryForGuests: 'Keessummootaaf Bilisa',
      aLaCarteMenu: 'Menyu irraa Ajajaa',
      facilityHighlights: [
        'Ciree Bilisaa',
        'Wi-Fi Saffisaa Bilisaa',
        'Iddoo Konkolaataa Eegumsa Qabu',
        'Baalkoonii Dhuunfaa',
        'Mana Nyaataa Hoteelaa',
        'Hoteela Aara Irraa Bilisa',
      ],
      packagesHeading: 'Faayidaa Ajaja Kallattii fi Paakeejjii',
      packagesSummary:
        'Turtii dheeraa fi ajaja kallattiif hir’ina addaa argadhaa; cireen ganamaa bilisa dabalama.',
      validUntil: 'Hanga',
      promoCode: 'Koodii Hir’inaa',
      discountOff: 'HIR’INA',
      applyOffer: 'Hir’ina Fayyadamaa',
      conciergeTours: 'Daawwannaa Qindeessuu',
      hararImageAlt: 'Karaa gara magaalaa dallaa Harar Jugol seensisu',
      hararDescription:
        'Jugol UNESCO irratti galmaa’e, Mana Arthur Rimbaud, gabaa mi’eessituu fi duudhaa galgalaa Karra Waraabessaa hoteela irraa fagoo miti. Qindeessaan keenya qajeelchitoota naannoo amanamoo ni qopheessa.',
      hararGuide: 'Qajeelfama Harar fi Daawwannaa Ilaalaa',
      restaurantMenu: 'Menyu Mana Nyaataa Ilaalaa',
      verifiedFeedback: 'Yaada Keessummaa Mirkanaa’e',
      shareExperience: 'Muuxannoo Keessan Qoodaa →',
      signInToRate: 'Turtii Keessan Madaaluuf Seenaa →',
      stars: 'urjii 5 keessaa',
      visitReception: 'Iddoo Simannaa Daawwadhaa ykn Bilbilaa',
      contactDescriptionAfterAddress:
        'Gareen simannaa keenya Afaan Ingilizii, Amaaraa fi Afaan Oromoo dubbata.',
      receptionLabel: 'Simannaa 24/7',
      reservationsToursLabel: 'Ajaja fi Daawwannaa',
      checkInOutLabel: 'Seensa / Ba’iinsa',
      propertyPolicy: 'Seera Hoteelichaa',
      directions: 'Karaa fi Unka Gaaffii',
      roomCategories: {
        'standard-single': {
          name: 'Kutaa Dhuunfaa Idilee',
          tagline: 'Imaltoota kophaa fi ogeessotaaf bakka mooraa tasgabbaa’aa',
          bedConfig: 'Siree Kuuwiin 1',
        },
        'double-twin': {
          name: 'Kutaa Dacha / Tuwiin',
          tagline: 'Kutaa dacha ykn tuwiin bal’aa iddoo taa’umsa mijataa qabu',
          bedConfig: 'Siree Tuwiin 2 ykn Siree Dacha 1',
        },
        'king-executive': {
          name: 'Kutaa King / Suwiitii Ogeessaa',
          tagline: 'Suwiitii darbii ol’aanaa ilaalcha bal’aa, minjaala hojii fi iddoo boqonnaa qabu',
          bedConfig: 'Siree King 1 fi iddoo taa’umsa',
        },
      },
      services: {
        'srv-restaurant': {
          name: 'Mana Nyaataa fi Galma Nyaataa Hoteelaa',
          category: 'Nyaata',
          description:
            'Galma mijataa nyaata aadaa Hararii fi Itoophiyaa, saandwiichii haaraa fi nyaata galgalaa dhiyeessu.',
          schedule: 'Nyaata guyyaa guyyaan · Sa’aatii simannaa gaafadhaa',
        },
        'srv-cafe': {
          name: 'Mana Buna Ispiresoo fi Laawunji',
          category: 'Boqonnaa',
          description:
            'Mana buna mootummaa fi laawunji mijataa, buna Itoophiyaa haaraa, keeki fi nyaata salphaa qabu.',
          schedule: 'Guyyaa guyyaan · Ganama hanga galgala',
        },
        'srv-wifi': {
          name: 'Wi-Fi Saffisaa Bilisaa',
          category: 'Walqunnamtii',
          description:
            'Darbiiwwan keessummootaa hunda keessatti hojii fagoo, bilbila viidiyoo fi karoora imalaaf Wi-Fi ni jira.',
          schedule: 'Bilisaa · 24/7',
        },
        'srv-majlis': {
          name: 'Laawunji Garee Majliisa Aadaa Hararii',
          category: 'Daldala',
          description:
            'Walga’ii maatii, marii aadaa fi ibsa gareetiif laawunji bal’aa akkaataa Itoophiyaa.',
          schedule: 'Iddoo simannaatti dursee ajajaa',
        },
        'srv-steam-bath': {
          name: 'Shawara Jettota Hedduu fi Mana Dhiqannaa Dhuunfaa',
          category: 'Fayyaa',
          description:
            'Suwiitota filataman keessatti mana dhiqannaa dhuunfaa qulqulluu fi shawara jettota hedduu cufamaa.',
          schedule: 'Kutaa keessa · 24/7',
        },
        'srv-parking': {
          name: 'Mooraa Konkolaataa Eegumsa Qabu Bilisaa',
          category: 'Geejjiba',
          description:
            'Konkolaataa fi konkolaataa daawwannaa Charleville Avenue irratti mooraa eegumsa qabu keessatti dhaabaa.',
          schedule: 'Keessummootaaf bilisaa · 24/7',
        },
      },
      offers: {
        'offer-harar10': {
          title: 'Turtii Dhaala Harar',
          categoryTag: 'Torban Dhuma fi Aadaa',
          description: 'Halkan lamaa fi isaa ol turuun 10% qusadhaa; daawwannaa Jugol fi Karra Waraabessaaf ajaja dursa argadhaa.',
        },
        'offer-exec15': {
          title: 'Paakeejjii Daldala Ogeessaa',
          categoryTag: 'Dhaabbataa fi Dipilomaasii',
          description: 'Suwiitii King irratti 15% qusadhaa; laawunji walga’ii fi yeroo ba’iinsaa 1:00 PM dabalatee.',
        },
        'offer-sumeya20': {
          title: 'Boqonnaa Turtii Dheeraa',
          categoryTag: 'Turtii Halkan 5 ol',
          description: 'Halkan shanii fi isaa ol turuun 20% qusadhaa; uffata sibiilaan sirreessuun bilisa.',
        },
      },
      reviews: {
        'rev-1': {
          title: 'Kutaawwan qulqulluu fi simannaa Hararii ho’aa',
          comment: 'Hararitti yeroo sadaffaaf hojii dhufeen Hoteelli Sumeyaa ammallee adda. Wi-Fi saffisaa, suwiitii baalkoonii qulqulluu fi cireen aadaa baay’ee mi’aawa.',
          roomCategoryName: 'Kutaa King / Suwiitii Ogeessaa',
        },
        'rev-2': {
          title: 'Magaalaa dallaa daawwachuuf bakka gaarii',
          comment: 'Simannaan karaa seenaa qabu fi Mana Rimbaud daawwachuuf qajeelchaa qopheesse; galgala gara Karra Waraabessaa geessan. Bakki konkolaataa nageenya qaba.',
          roomCategoryName: 'Kutaa Dacha / Tuwiin',
        },
        'rev-3': {
          title: 'Hoteela Silaasee keessatti tasgabbaa’aa fi aara irraa bilisa',
          comment: 'Kutaawwan qulqulluu, simannaa xiyyeeffannoo qabu fi kaffaltii Telebirr saffisaa. Dukaana Silaaseetti miilaan deemuun salphaadha.',
          roomCategoryName: 'Kutaa Dhuunfaa Idilee',
        },
      },
    },
    footer: {
      description:
        'Giddugala Silaasee, Harar keessatti simannaa Itoophiyaa ammayyaa, baalkoonii dhuunfaa fi mooraa tasgabbaa’aa eegumsa qabu.',
      exploreHotel: 'Hoteela Daawwadhaa',
      reservationsAndServices: 'Ajaja fi Tajaajila Keessummaa',
      reserveOnline: 'Kutaa Toora Intarneetii Ajajaa',
      checkOrModify: 'Ajaja Ilaalaa ykn Jijjiiraa',
      corporateInquiries: 'Gaaffii Dhaabbataa fi Konfiransii',
      locationAndReception: 'Bakka fi Simannaa',
      reception: 'Simannaa',
      reservationsTours: 'Ajaja fi Daawwannaa',
      checkIn: 'Seensa',
      checkOut: 'Ba’iinsa',
      allRightsReserved: '© {year} Hoteela Sumeyaa, Harar, Itoophiyaa. Mirgi hundi seeraan eegama.',
      ratesAndBenefits: 'Gatiin Birrii Itoophiyaa (ETB)n agarsiifama.',
      facebook: 'Hoteela Sumeyaa Facebook irratti',
      instagram: 'Hoteela Sumeyaa Instagram irratti',
      linkedin: 'Hoteela Sumeyaa LinkedIn irratti',
    },
  },
};

export function getDateLocale(language: SupportedLanguage): string {
  switch (language) {
    case 'am':
      return 'am-ET';
    case 'om':
      return 'om-ET';
    case 'en':
    default:
      return 'en-ET';
  }
}
