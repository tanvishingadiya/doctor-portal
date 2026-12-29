import StatCard from "./StatCard";

//---------------------Dashboard Statistics----------------//

const statCards = [
  { id: "newRequests", title: "New Requests" },
  { id: "todaysAppointments", title: "Today's Appointments" },
  { id: "completedToday", title: "Completed Today" },
  { id: "totalPatients", title: "Total Patients" },
];


const DashboardStats = ({ stats = {} }) => {

  //---------------------Dashboard Statistics----------------//

  // Display  SUMMY DATA IN CARD .
  return (
    <div className="grid grid-cols-2 gap-3 640:gap-4 1536:grid-cols-[1.1fr_1fr_1fr_1fr]">

      {statCards.map((stat) => (

        <StatCard
          key={stat.id}
          title={stat.title}
          value={Number(stats[stat.id] || 0).toLocaleString()}
        />

      ))}

    </div>
  );
};

export default DashboardStats;
