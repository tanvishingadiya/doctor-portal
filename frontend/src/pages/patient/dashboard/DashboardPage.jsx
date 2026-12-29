import { useMemo, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import WelcomeBanner from "../../../components/patient/dashboard/WelcomeBanner";
import NextAppointmentCard from "../../../components/patient/dashboard/NextAppointmentCard";
import MoodTracker from "../../../components/patient/dashboard/MoodTracker";
import CommunityFeed from "../../../components/patient/dashboard/CommunityFeed";
import HealthMedication from "../../../components/patient/dashboard/HealthMedication";
import CreatePost from "../../../components/patient/dashboard/CreatePost";
import DoctorsAndDevices from "../../../components/patient/dashboard/DoctorsAndDevices";
import { getAppointments } from "../../../services/patient/appointmentservice";
import { getPatientDoctors } from "../../../services/patient/doctorservice";
import { authStore } from "../../../services/store/authStore";
// Only the data that changes is imported
import {
  createPostData,
  communityFeedData,
  healthMedicationData,
} from "../../../data/patient/dashboardData";

function DashboardPage() {
  const session = useSyncExternalStore(authStore.subscribe, authStore.getSession, () => null);
  const name = [session?.user?.first_name, session?.user?.last_name].filter(Boolean).join(" ") || "there";
  const upcomingQuery = useQuery({
    queryKey: ["patient", "appointments", "dashboard", "upcoming"],
    queryFn: () => getAppointments("upcoming"),
  });
  const requestsQuery = useQuery({
    queryKey: ["patient", "appointments", "dashboard", "requests"],
    queryFn: () => getAppointments("requests"),
  });
  const doctorsQuery = useQuery({
    queryKey: ["patient", "doctors", "dashboard"],
    queryFn: getPatientDoctors,
  });
  const nextAppointment = useMemo(() => {
    const upcoming = upcomingQuery.data?.appointments?.[0];
    const pending = (requestsQuery.data?.appointments || []).find((item) =>
      ["pending", "pending review", "needs_info", "needs info"].includes(String(item.status || "").toLowerCase())
    );
    return upcoming || pending || null;
  }, [upcomingQuery.data, requestsQuery.data]);

  return (
    // Page content 
    <div className="@container/dashboard flex min-w-0 flex-col gap-[30px] px-0 py-4 sm:py-6">
      {/* Top row: banner + next appointment card */}
      <div className="mx-auto grid min-w-0 w-full max-w-[1541px] grid-cols-1 items-end gap-[30px] @min-[1100px]/dashboard:grid-cols-[minmax(0,1fr)_362px] @min-[1541px]/dashboard:grid-cols-[1149px_362px]">
        <div className="min-w-0 w-full max-w-[1149px]">
          <WelcomeBanner name={name} />
        </div>

        <div className="w-full min-w-0 @min-[1100px]/dashboard:max-w-[362px]">
          <NextAppointmentCard appointment={nextAppointment} loading={upcomingQuery.isLoading || requestsQuery.isLoading} />
        </div>
      </div>

      {/* Second row: left column + right column */}
      <div className="mx-auto grid min-w-0 w-full max-w-[1541px] grid-cols-1 gap-[30px] @min-[1100px]/dashboard:grid-cols-[minmax(0,671fr)_minmax(0,840fr)] @min-[1541px]/dashboard:grid-cols-[671px_840px]">
        {/* Left column */}
        <div className="flex min-w-0 w-full flex-col gap-[20px] @min-[1100px]/dashboard:max-w-[671px]">
          <MoodTracker />

          <CommunityFeed posts={communityFeedData.posts} />

          <HealthMedication
            prescriptionStatus={healthMedicationData.prescriptionStatus}
            reminder={healthMedicationData.reminder}
            healthyLife={healthMedicationData.healthyLife}
            vitals={healthMedicationData.vitals}
            activity={healthMedicationData.activity}
          />
        </div>

        {/* Right column */}
        <div className="flex min-w-0 w-full flex-col gap-[20px] @min-[1100px]/dashboard:max-w-[840px]">
          <CreatePost
            userName={name}
            role={createPostData.role}
          />

          <DoctorsAndDevices
            doctors={doctorsQuery.data || []}
            doctorsLoading={doctorsQuery.isLoading}
            doctorsError={doctorsQuery.error?.message}
          />
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
