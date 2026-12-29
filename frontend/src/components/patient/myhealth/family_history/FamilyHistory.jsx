import { useState } from "react";
import { familyConditions } from "../../../../data/patient/HealthData";
import tick from "../../../../assets/icons/patient/blue_tick_icon.svg";
const FamilyHistory = () => {
    const [conditions, setConditions] = useState(familyConditions);
    // Flip checked (true <-> false) for one condition only
    const handleToggle = (id) => {
        setConditions(
            conditions.map((c) => (c.id === id ? { ...c, checked: !c.checked } : c))
        );
    };
    return (
        <section className="mt-4 rounded-2xl bg-white p-3 1024:p-4">
            <h2 className="font-poppins text-[clamp(14px,1.1vw,20px)] font-semibold text-gray900">
                My Family History
            </h2>
            <p className="mt-5 font-poppins text-[clamp(12px,0.95vw,16px)] text-gray-800">
                Does anyone in your family have the following conditions?
            </p>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 ">
                {conditions.map((c) => (
                    <label
                        key={c.id}
                        className="flex min-h-[72px] cursor-pointer items-center gap-4 rounded-xl border
border-gray-300 bg-white px-3 py-3 font-poppins text-[clamp(13px,1.05vw,18px)] text-gray800"
                    >
                        {<input
                            type="checkbox"
                            checked={c.checked}
                            onChange={() => handleToggle(c.id)}
                            className="peer appearance-none"
                        />}
                        {<span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-blue-500 text-blue-600 peer-focus-visible:ring-2 peer-focus-visible:ring-blue400">
                            {c.checked && (
                                <img
                                    src={tick}
                                    alt=""
                                    className="h-3 w-3 object-contain"
                                />
                            )}
                        </span>}
                        {c.label}
                    </label>
                ))}
            </div>
        </section>
    );
};
export default FamilyHistory;