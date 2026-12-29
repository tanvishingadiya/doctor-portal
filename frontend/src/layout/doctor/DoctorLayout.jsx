
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import DoctorSidebar from "../../components/doctor/DoctorSidebar";
import DoctorTopbar from "../../components/doctor/DoctorTopbar";
import ScrollToTop from "../../components/doctor/common/ScrollToTop";
import apiClient from "../../services/api/client";
import { authStore } from "../../services/store/authStore";

// Thin scrollbar for dashboard.
const THIN_SCROLLBAR =
    "[scrollbar-width:thin] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[var(--color-cool-gray)] [&::-webkit-scrollbar-track]:bg-[var(--color-cloud-gray)]";

const DoctorLayout = () => {
    // Sidebar drawer for mobile.
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Close the sidebar drawer when the screen reaches desktop size.
    useEffect(() => {
        const desktop = window.matchMedia("(min-width: 1024px)");

        const closeDrawer = (event) => {
            if (event.matches) {
                setIsSidebarOpen(false);
            }
        };

        desktop.addEventListener("change", closeDrawer);

        // Remove the listener when the component unmounts.
        return () => desktop.removeEventListener("change", closeDrawer);
    }, []);

    // Identify the current page.
    const { pathname } = useLocation();
    const userId = authStore.getSession()?.user?.id;
    const isProfilePage = pathname.startsWith("/doctor/profile");

    // Keep the shared header in sync with the same profile query used by Profile.
    const profileQuery = useQuery({
        queryKey: ["doctor", "profile", userId],
        queryFn: async () => {
            const response = await apiClient.get("/api/doctor/profile");
            return response.data.data;
        },
        enabled: Boolean(userId),
    });

    const profile = profileQuery.data?.profile;
    const profileDocumentsQuery = useQuery({
        queryKey: ["doctor", "profile-documents", userId],
        queryFn: async () => {
            const response = await apiClient.get("/api/doctor/profile/documents");
            return response.data.data || [];
        },
        enabled: Boolean(userId && isProfilePage),
    });

    const isMessagesPage = pathname.startsWith("/doctor/messages");
    const isDashboardPage = pathname === "/doctor/dashboard";
    const isSupportPage = pathname === "/doctor/support";
    const isPatientsPage = pathname.startsWith("/doctor/patients");
    const isAddNotePage = pathname.startsWith("/doctor/add-note");
    const isBillingPage = pathname.startsWith("/doctor/billing");
    const isBillingDetailsPage = isBillingPage && pathname !== "/doctor/billing";
    const isPatientDetailsPage = isPatientsPage && pathname !== "/doctor/patients";

    // Report Analytics and Notifications keep the wider 36px spacing.
    const isReportPage = pathname.startsWith("/doctor/report-analytics");
    const isNotificationsPage = pathname.startsWith("/doctor/notifications");

    // Set horizontal padding according to the current page.
    let wideScreenPadding = "2xl:px-5";

    if (isReportPage || isNotificationsPage) {
        wideScreenPadding = "2xl:px-5";
    }

    if (isSupportPage) {
        wideScreenPadding = "2xl:px-6";
    }

    // Dashboard keeps its scrollbar always visible.
    let scrollClass = "overflow-y-auto";

    if (isDashboardPage) {
        scrollClass = `overflow-y-scroll ${THIN_SCROLLBAR}`;
    }

    // Main content area classes.
    let mainClass = `min-h-0 ${scrollClass} px-3 py-4 sm:px-4 md:px-5 md:py-[30px] ${wideScreenPadding}`;

    // Patient CSS: 42px below the topbar for the list, 37px for details.
    if (isPatientsPage) {
        mainClass = `min-h-0 ${scrollClass} px-3 py-4 sm:px-4 md:px-5 md:py-[30px] 2xl:px-5 ${isPatientDetailsPage ? "2xl:pt-[37px]" : "2xl:pt-[42px]"}`;
    }

    // Billing CSS: 36px below the topbar for invoice list, 37px for details.
    if (isBillingPage) {
        mainClass = `min-h-0 ${scrollClass} px-3 py-4 sm:px-4 md:px-5 md:py-[30px] 2xl:px-5 ${isBillingDetailsPage ? "2xl:pt-[37px]" : "2xl:pt-[36px]"}`;
    }

    // Add Note Figma: 20px horizontal and 30px top spacing at desktop width.
    if (isAddNotePage) {
        mainClass = `min-h-0 ${scrollClass} px-3 py-4 sm:px-4 md:px-5 md:py-[30px] 2xl:px-5 2xl:pt-[30px]`;
    }

    // Messages page has no padding or outer scrolling.
    if (isMessagesPage) {
        mainClass = "min-h-0 overflow-hidden p-0";
    }

    return (
        <div className="flex h-dvh min-h-0 w-full min-w-0 overflow-hidden bg-white">
            {/* Scroll to top when the route changes. */}
            <ScrollToTop />

            <DoctorSidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />

            <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                <DoctorTopbar
                    onMenuClick={() => setIsSidebarOpen(true)}
                    profile={profile}
                    professional={profileQuery.data?.professional}
                    profileDocuments={profileDocumentsQuery.data}
                    profileDocumentsLoaded={profileDocumentsQuery.isSuccess}
                />

                {/* ScrollToTop uses data-scroll-container. */}
                <main
                    data-scroll-container
                    className={`w-full min-w-0 flex-1 ${mainClass} ${isProfilePage ? "bg-white" : ""}`}
                >
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DoctorLayout;
