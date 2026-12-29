import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import PatientSidebar from "../../components/patient/PatientSidebar";
import PatientHeader from "../../components/patient/PatientHeader";

const PatientLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const isBillingPage = pathname.endsWith("/insurance-billing");

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white">
      {/* Pass state to Sidebar */}
      <PatientSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Pass state to Header */}
        <PatientHeader setIsOpen={setIsSidebarOpen} />

        <main
          className={`min-h-0 flex-1 overflow-y-auto ${
            isBillingPage
              ? "overscroll-y-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              : ""
          }`}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default PatientLayout;
