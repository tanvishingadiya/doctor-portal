import { useState } from "react";
import ToggleSwitch from "../../../common/ToggleSwitch";
import EmptyMessage from "../Emptymessage";
import MedicationForm from "./MedicationForm";
const Medications = () => {
    const [takingMedication, setTakingMedication] = useState(true);
    return (
        <section className="rounded-xl bg-white p-3 1024:p-4">
            <h2 className="font-poppins font-medium text-charcoal text-[clamp(12px,1.05vw,20px)]">
                My Medications
            </h2>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="font-poppins text-charcoal text-[clamp(12px,0.95vw,18px)]">
                    Are you currently taking any medication?
                </p>
                <ToggleSwitch
                    value={takingMedication}
                    onChange={setTakingMedication}
                    label="Are you currently taking any medication?"
                />
            </div>
            {takingMedication ? (
                <MedicationForm />
            ) : (
                <EmptyMessage>No Medications reported.</EmptyMessage>
            )}
        </section>
    );
};
export default Medications;