import HealthConditions from "../conditions/HealthConditions";
import Medications from "../medications/Medications";
import Allergies from "../allergies/Allergies";
import Surgeries from "../Surgeries/Surgeries";
const HealthHistory = () => {
    return (
        <div className="mt-4 space-y-4">
            <HealthConditions />
            <Medications />
            <Allergies />
            <Surgeries />
        </div>
    );
};
export default HealthHistory;