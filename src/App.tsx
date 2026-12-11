import { AppProvider, useApp } from './context/AppContext.tsx';
import { Navbar } from './components/navigation/Navbar.tsx';
import { Footer } from './components/navigation/Footer.tsx';
import { AuthModal } from './components/auth/AuthModal.tsx';
import { BookingModal } from './components/booking/BookingModal.tsx';
import { BookingLookupModal } from './components/booking/BookingLookupModal.tsx';
import { HomePage } from './pages/public/HomePage.tsx';
import { RoomsPage } from './pages/public/RoomsPage.tsx';
import { AmenitiesPage } from './pages/public/AmenitiesPage.tsx';
import { RestaurantPage } from './pages/public/RestaurantPage.tsx';
import { ExploreHararPage } from './pages/public/ExploreHararPage.tsx';
import { AboutPage } from './pages/public/AboutPage.tsx';
import { GalleryPage } from './pages/public/GalleryPage.tsx';
import { ContactPage } from './pages/public/ContactPage.tsx';
import { GuestDashboard } from './pages/dashboards/GuestDashboard.tsx';
import { CashierDashboard } from './pages/dashboards/CashierDashboard.tsx';
import { ManagerDashboard } from './pages/dashboards/ManagerDashboard.tsx';
import { AdminDashboard } from './pages/dashboards/AdminDashboard.tsx';

function AppShell() {
  const { viewMode, currentUser, currentPage } = useApp();

  const renderRoleDashboard = () => {
    if (!currentUser) return null;
    switch (currentUser.role) {
      case 'admin':
        return <AdminDashboard />;
      case 'manager':
        return <ManagerDashboard />;
      case 'cashier':
        return <CashierDashboard />;
      case 'guest':
      default:
        return <GuestDashboard />;
    }
  };

  const renderPublicPage = () => {
    switch (currentPage) {
      case 'rooms':
        return <RoomsPage />;
      case 'amenities':
        return <AmenitiesPage />;
      case 'restaurant':
        return <RestaurantPage />;
      case 'explore':
        return <ExploreHararPage />;
      case 'about':
        return <AboutPage />;
      case 'gallery':
        return <GalleryPage />;
      case 'contact':
        return <ContactPage />;
      case 'home':
      default:
        return <HomePage />;
    }
  };

  if (viewMode === 'dashboard' && currentUser) {
    return (
      <>
        {renderRoleDashboard()}
        <BookingModal />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div key={currentPage} className="flex-1 public-page-transition">
        {renderPublicPage()}
      </div>
      <Footer />
      <AuthModal />
      <BookingModal />
      <BookingLookupModal />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
