
import { useState } from "react";
import ToggleSwitch from "../../../common/ToggleSwitch";
import EmptyMessage from "../Emptymessage";
import AllergyForm from "./AllergyForm";

const Allergies = () => {
  const [hasAllergies, setHasAllergies] = useState(false);

  return (
    <section className="rounded-xl bg-white p-3 1024:p-4">
      <h2 className="font-poppins font-medium text-charcoal text-[clamp(12px,1.05vw,20px)]">
        My Allergies
      </h2>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="font-poppins text-charcoal text-[clamp(12px,0.95vw,18px)]">
          Do you have any allergies or drug sensitivities?
        </p>

        <ToggleSwitch
          value={hasAllergies}
          onChange={setHasAllergies}
          label="Do you have any allergies or drug sensitivities?"
        />
      </div>

      {hasAllergies ? (
        <AllergyForm />
      ) : (
        <EmptyMessage>No Allergies reported.</EmptyMessage>
      )}
    </section>
  );
};

export default Allergies;
