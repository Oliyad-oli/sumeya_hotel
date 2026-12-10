import type { SupportedLanguage } from '../types/index.ts';

export interface TranslationPack {
  brandName: string;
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
}

export const TRANSLATIONS: Record<SupportedLanguage, TranslationPack> = {
  en: {
    brandName: 'Sumeya Hotel',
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
    signIn: 'Guest Sign In',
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
  },
  am: {
    brandName: 'ሱመያ ሆቴል',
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
    myBooking: 'ቦታ ማየት',
    signIn: 'ይግቡ',
    openDashboard: 'መለያዬ',
    checkInLabel: 'መግቢያ (2:00 PM)',
    checkOutLabel: 'መውጫ (11:00 AM)',
    guestsLabel: 'እንግዶች',
    roomTypeLabel: 'የክፍል ዓይነት',
    searchRooms: 'ክፍል ፈልግ',
    exploreServices: 'አገልግሎቶችን ይመልከቱ',
    perNight: 'በሌሊት',
    allCategories: 'ሁሉም ክፍሎች',
    featuredTitle: 'የተመረጡ ክፍሎች',
    servicesTitle: 'የሆቴል አገልግሎቶች',
    offersTitle: 'ልዩ ቅናሾች',
    reviewsTitle: 'የእንግዶች አስተያየት',
    hararTitle: 'ታሪካዊቷን ሐረር ይጎብኙ',
    contactTitle: 'ሻርለቪል ጎዳና፣ ስላሴ',
    smokeFreeNotice: 'ከጭስ ነፃ የሆነ ሆቴል',
  },
  om: {
    brandName: 'Hoteela Sumeyaa',
    navHome: 'Fuula Duraa',
    navRooms: 'Kutaawwan',
    navServices: 'Tajaajila',
    navDining: 'Nyaata',
    navHarar: 'Harar Daawwadhaa',
    navAbout: 'Waa’ee Keenya',
    navGallery: 'Suuraa',
    navContact: 'Nu Quunnamaa',
    bookRoom: 'Kutaa Qabadhaa',
    exploreRooms: 'Kutaawwan Ilaali',
    myBooking: 'Galmee Barbaadi',
    signIn: 'Seeni',
    openDashboard: 'Herrega Koo',
    checkInLabel: 'Seensa (2:00 PM)',
    checkOutLabel: 'Ba’insa (11:00 AM)',
    guestsLabel: 'Keessummoota',
    roomTypeLabel: 'Gosa Kutaa',
    searchRooms: 'Barbaadi',
    exploreServices: 'Tajaajila Ilaali',
    perNight: 'halkan tokkoof',
    allCategories: 'Gosa Hunda',
    featuredTitle: 'Kutaawwan Filatamoo',
    servicesTitle: 'Tajaajila Hoteelaa',
    offersTitle: 'Hir’ina Addaa',
    reviewsTitle: 'Yaada Keessummootaa',
    hararTitle: 'Magaalaa Seenaa Harar',
    contactTitle: 'Daandii Chaarliviil, Silaasee',
    smokeFreeNotice: 'Hoteela Aara Irraa Bilisaa',
  },
};
