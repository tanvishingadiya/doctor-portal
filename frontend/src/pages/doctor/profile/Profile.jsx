import { useLocation, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import apiClient from "../../../services/api/client";
import { authStore } from "../../../services/store/authStore";
import ProfileTabs from "../../../components/doctor/profile/ProfileTabs";
import PersonalInformation from "../../../components/doctor/profile/PersonalInformation";
import ProfessionalDetails from "../../../components/doctor/profile/ProfessionalDetails";
import CredentialsDocuments from "../../../components/doctor/profile/CredentialsDocuments";
import SecuritySettings from "../../../components/doctor/profile/SecuritySettings";

const profileTabs = [
  "Personal Information",
  "Professional Details",
  "Credentials & Documents",
  "Security Settings",
];

const Profile = () => {
  const { state: routeState } = useLocation();
  const { tab: routeTab } = useParams();
  const userId = authStore.getSession()?.user?.id;

  const profileQuery = useQuery({
    queryKey: ["doctor", "profile", userId],
    queryFn: async () => {
      const response = await apiClient.get("/api/doctor/profile");
      return response.data.data;
    },
  });

  const requestedTab = profileTabs.find(
    (tab) => tab.toLowerCase().replace(/\W+/g, "-") === routeTab
  );

  const activeTab =
    requestedTab ||
    (profileTabs.includes(routeState?.tab)
      ? routeState.tab
      : "Personal Information");

  let activeSection = null;

  if (profileQuery.isLoading) {
    activeSection = <p role="status">Loading profile…</p>;
  } else if (profileQuery.isError) {
    activeSection = (
      <p role="alert">
        Could not load your profile. Check your connection and try again.
        <button
          type="button"
          onClick={() => profileQuery.refetch()}
          className="ml-2 text-biloxi-blue underline"
        >
          Retry
        </button>
      </p>
    );
  } else if (activeTab === "Personal Information") {
    activeSection = (
      <PersonalInformation profile={profileQuery.data.profile} />
    );
  } else if (activeTab === "Professional Details") {
    activeSection = (
      <ProfessionalDetails professional={profileQuery.data.professional} />
    );
  } else if (activeTab === "Credentials & Documents") {
    activeSection = <CredentialsDocuments />;
  } else if (activeTab === "Security Settings") {
    activeSection = <SecuritySettings phone={profileQuery.data.profile.mobile} />;
  }

  return (
    <section className="mx-auto min-h-full w-full bg-white">
      <div>
        <ProfileTabs
          tabs={profileTabs}
          activeTab={activeTab}
        />
      </div>

      <div className="mt-4 640:mt-[38px]">
        {activeSection}
      </div>
    </section>
  );
};

export default Profile;
