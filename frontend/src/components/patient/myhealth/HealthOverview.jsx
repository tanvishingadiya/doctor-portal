import DoctorProgressCard from "./DoctorProgressCard";
import HealthQuickActions from "./HealthQuickActions";
const HealthOverview = () => {
    return (
        <div className="grid grid-cols-1 gap-4 1536:grid-cols-2">
            <div className="min-w-0 rounded-2xl bg-cloud-break p-3 1024:p-4">
                <DoctorProgressCard />
            </div>
            <div className="min-w-0 rounded-2xl bg-cloud-break p-3 1024:p-4">
                <HealthQuickActions />
            </div>
        </div>
    );
};
export default HealthOverview;