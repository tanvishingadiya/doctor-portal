import { useState } from "react";
import Button from "../../../components/admin/AddButton";
import DependentSection from
    "../../../components/patient/dependents/DependentSection";
import Dependent_form from "../../../components/patient/dependents/Dependent_form";
import Dependent_profile from
    "../../../components/patient/dependents/Dependent_profile";
import Data from "../../../data/patient/dependentsData";
const Dependents = () => {
    const [dependents, setDependents] = useState(Data);
    const [showForm, setShowForm] = useState(false);
    const [selected, setSelected] = useState(null);
    if (showForm) {
        return <Dependent_form onClose={() => setShowForm(false)} />;
    }
    if (selected) {
        return (
            <Dependent_profile
                dependent={selected}
                onBack={() => setSelected(null)}
            />
        );
    }
    return (
        <div className="space-y-4 px-3 py-4 font-poppins sm:px-4 1024:px-5">
            <div className="flex justify-end py-2 pr-5">
                <Button
                    onClick={() => setShowForm(true)}
                    label="Add Dependent">
                </Button>
            </div>
            <div>
                <DependentSection
                    dependents={dependents}
                    onViewProfile={setSelected}
                />
            </div>
        </div>
    );
};
export default Dependents;

