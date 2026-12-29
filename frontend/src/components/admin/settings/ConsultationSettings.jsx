// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import { useState } from "react";
import AdminButton from "../common/AdminButton";

const timeOptions = ["15 mins", "30 mins", "45 mins", "60 mins"];
const bufferOptions = ["5 mins", "10 mins"];

// --------------------------------------------------------- Consultation Option --------------------------------------------------------- //
// Render a reusable controlled radio choice for consultation timing.
const RadioOption = ({ name, value, checked, onChange }) => (
    <label className="flex w-fit cursor-pointer items-center gap-2 font-lato text-[14px] text-black 1024:text-[16px]">
        <input
            type="radio"
            name={name}
            value={value}
            checked={checked}
            onChange={() => onChange(value)}
            className="size-4 accent-cornflower-blue"
        />
        {value}
    </label>
);

// --------------------------------------------------------- Consultation Settings Card --------------------------------------------------------- //
const ConsultationSettings = ({ onSave }) => {
    // Store selected session and buffer durations for this card.
    const [consultationTime, setConsultationTime] = useState("15 mins");
    const [bufferTime, setBufferTime] = useState("5 mins");

    return (
        <section className="flex min-w-0 flex-col gap-4 rounded-[10px] bg-himalayan-white p-5 1024:min-h-[520px] 1024:gap-[22px] 1024:p-[34px] 1024:rounded-[16px]">
            <h2 className="font-poppins text-[18px] font-medium text-black">
                Consultation Settings
            </h2>
            {/* Choose the default consultation duration. */}
            <fieldset className="flex flex-col gap-1">
                <legend className="mb-1 font-lato text-[14px] text-black 1024:text-[16px]">
                    Default Consultation Time
                </legend>
                {timeOptions.map((option) => (
                    <RadioOption
                        key={option}
                        name="consultation-time"
                        value={option}
                        checked={consultationTime === option}
                        onChange={setConsultationTime}
                    />
                ))}
            </fieldset>
            {/* Choose the break between consecutive sessions. */}
            <fieldset className="flex flex-col gap-1">
                <legend className="mb-1 font-lato text-[14px] text-black 1024:text-[16px]">
                    Buffer Time Between Sessions
                </legend>
                {bufferOptions.map((option) => (
                    <RadioOption
                        key={option}
                        name="buffer-time"
                        value={option}
                        checked={bufferTime === option}
                        onChange={setBufferTime}
                    />
                ))}
            </fieldset>
            <AdminButton
                radius="md"
                onClick={onSave}
                className="!h-[42px] !w-[160px] !px-4 !text-[14px] 1024:!h-[56px] 1024:!w-[210px] 1024:!text-[16px]"
            >
                Save Changes
            </AdminButton>
        </section>
    );
};

export default ConsultationSettings;
