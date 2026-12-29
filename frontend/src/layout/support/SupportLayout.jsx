// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import SupportHeader from '../../components/support/SupportHeader';
import SupportSidebar from '../../components/support/SupportSidebar';

// -------------------------------------------------------- Component -----------------------------------------------//
const SupportLayout = () => {
  const { pathname } = useLocation();

  // -------------------------------------------------------- Component States -----------------------------------------------//
  // Mobile sidebar open or closed
  const [showSidebar, setShowSidebar] = useState(false);

  // -------------------------------------------------------- Header Title -----------------------------------------------//
  // Decide the header title from the current URL
  let title = 'Support Tickets';
  if (pathname.includes('notifications')) title = 'Notifications';
  if (pathname.includes('my-tickets')) title = 'My Tickets';
  if (pathname.includes('profile')) title = 'Profile';

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white">

      {/* ----------------------------------------------- Desktop Sidebar ----------------------------------------------- */}
      {/* Sidebar for large screens */}
      <aside className="w-[24%] xl:w-[20%] 2xl:w-[18%] min-w-60 max-w-85 shrink-0 hidden lg:flex flex-col overflow-y-auto bg-downy-fluff">
        <SupportSidebar />
      </aside>

      {/* ----------------------------------------------- Mobile Overlay ----------------------------------------------- */}
      {/* Dark background behind the mobile sidebar, click to close */}
      {showSidebar && (
        <div
          className="fixed inset-0 bg-black/40 z-60 lg:hidden transition-opacity"
          onClick={() => setShowSidebar(false)}
        />
      )}

      {/* ----------------------------------------------- Mobile Sidebar ----------------------------------------------- */}
      {/* Sidebar for mobile (slides in from left) */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-70 w-[80%] sm:w-[60%] md:w-[45%] max-w-[320px] bg-downy-fluff shadow-2xl transition-transform duration-300 ease-in-out lg:hidden flex flex-col ${
          showSidebar ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Close the sidebar after clicking a link or the close button */}
        <SupportSidebar
          onNavigate={() => setShowSidebar(false)}
          onClose={() => setShowSidebar(false)}
        />
      </aside>

      {/* ----------------------------------------------- Right Side: Header & Page Content ----------------------------------------------- */}
      {/* Header + page content */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {/* Menu button in the header opens the mobile sidebar */}
        <SupportHeader title={title} onMenuToggle={() => setShowSidebar(true)} />

        <main className="min-h-0 flex-1 overflow-y-auto bg-white pb-28 sm:pb-16">
          {/* The child route page (tickets, notifications, profile) shows here */}
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default SupportLayout;