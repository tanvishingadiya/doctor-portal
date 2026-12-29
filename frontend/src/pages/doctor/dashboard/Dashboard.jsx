
import { useQuery } from "@tanstack/react-query";
import DashboardStats from "../../../components/doctor/dashboard/DashboardStats";
import TodaySchedule from "../../../components/doctor/dashboard/TodaySchedule";
import AppointmentRequests from "../../../components/doctor/dashboard/AppointmentRequests";
import QuickActions from "../../../components/doctor/dashboard/QuickActions";
import { authStore } from "../../../services/store/authStore";

import { DOCTOR_DASHBOARD_QUERY_KEY, getDoctorDashboard } from "../../../services/doctor/dashboardApi";


const Dashboard = () => {
  const userId = authStore.getSession()?.user?.id;
  const dashboardQuery = useQuery({
    queryKey: [...DOCTOR_DASHBOARD_QUERY_KEY, userId],
    queryFn: getDoctorDashboard,
    staleTime: 30_000,
    refetchInterval: 15_000,
    refetchOnWindowFocus: true,
  });

  if (dashboardQuery.isLoading) {
    return <p role="status" className="p-6 font-lato text-cool-gray">Loading dashboard…</p>;
  }

  if (dashboardQuery.isError) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3 p-6 font-lato text-cool-gray">
        <p>Could not load your dashboard.</p>
        <button type="button" onClick={() => dashboardQuery.refetch()} className="text-azul underline">
          Try again
        </button>
      </div>
    );
  }

  const dashboard = dashboardQuery.data;

  //---------------------Dashboard Layout----------------//

  return (
    <div>

      {/*---------------------Main Dashboard Grid----------------*/}

      <div className="grid grid-cols-1 items-start gap-5 1536:grid-cols-[minmax(0,0.94fr)_minmax(0,1fr)]">


        {/*---------------------Left Column----------------*/}

        <div className="flex flex-col gap-5 1536:gap-6">

          {/* Display dashboard statistics. */}
          <DashboardStats stats={dashboard.stats} />

          {/* Display today's appointment list. */}
          <TodaySchedule appointments={dashboard.todaySchedule} />

        </div>


        {/*---------------------Right Column----------------*/}

        <div className="flex flex-col gap-[30.56px]">

          {/* Display incoming appointment requests. */}
          <AppointmentRequests requests={dashboard.appointmentRequests} count={dashboard.stats.newRequests} />

          {/* Display dashboard quick actions. */}
          <QuickActions />

        </div>

      </div>

    </div>
  );
};

export default Dashboard;
