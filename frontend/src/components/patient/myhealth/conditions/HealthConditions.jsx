
import { useState } from "react";
import ToggleSwitch from "../../../common/ToggleSwitch";
import Button from "../../../common/Button";
import EmptyMessage from "../Emptymessage";
import ConditionSearch from "./ConditionSearch";


const HealthConditions = () => {
  const [hasConditions, setHasConditions] = useState(true);
  const [search, setSearch] = useState("");

  return (
    <section className="rounded-xl bg-white p-3 1024:p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-poppins font-medium text-charcoal text-[clamp(12px,1.05vw,20px)]">
          My Health Conditions
        </h2>

        <ToggleSwitch
          value={hasConditions}
          onChange={setHasConditions}
          label="Do you have any health conditions?"
        />
      </div>

      <p className="mt-5 font-poppins text-charcoal text-[clamp(12px,0.95vw,18px)]">
        Do you have any health conditions?
      </p>

      {hasConditions && (
        <>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <ConditionSearch value={search} onChange={setSearch} />

            <Button
              shine
              className="min-h-14 w-full shrink-0 rounded-xl font-poppins text-[clamp(13px,1vw,18px)] sm:w-auto"
            >
              Add Condition
            </Button>
          </div>
        </>
      )}

      {!hasConditions && (
        <EmptyMessage>No medical conditions reported.</EmptyMessage>
      )}
    </section>
  );
};

export default HealthConditions;
  