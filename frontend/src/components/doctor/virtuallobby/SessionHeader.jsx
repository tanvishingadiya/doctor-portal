import { useEffect, useState } from "react";
import patientAvatar from "../../../assets/images/doctor/patient_avatar.png";

const SessionHeader = ({ patient }) => {
    const [elapsedSeconds, setElapsedSeconds] = useState(0);
    useEffect(() => {
        const startedAt = Date.now();
        const timer = setInterval(() => setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000)), 1000);
        return () => clearInterval(timer);
    }, []);
    const elapsed = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, "0")}:${String(elapsedSeconds % 60).padStart(2, "0")}`;

    return (
        <div className="flex items-center justify-between gap-3 bg-white px-4 py-3 640:px-11 640:py-[22px]">
            <div className="flex w-full items-center gap-3 640:gap-[30px]">
                <img
                    src={patientAvatar}
                    alt={patient.name}
                    className="h-[50px] w-[50px] shrink-0 rounded-full object-cover"
                />
                <div className="flex w-full flex-col font-poppins text-dim-grey">
                    <span className="break-words text-base leading-snug 640:text-xl">{patient.name}</span>
                    <span className="text-sm 640:text-lg">Age : {patient.age}</span>
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5 font-poppins text-lg text-dim-grey 640:text-xl" aria-label={`Consultation time ${elapsed}`}>
                <span className="h-3 w-3 rounded-full bg-whero-red" aria-hidden="true" />
                <span>{elapsed}</span>
            </div>
        </div>
    );
};

export default SessionHeader;
