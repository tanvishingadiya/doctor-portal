/**
 * PatientSummary
 * ---------------------------------------------------------------------------
 * Round photo + name + age of a patient. Renders two siblings (photo, text),
 * so put it inside your own flex row.
 *
 * Props:
 *  - patient : { name, age, avatar }
 */
import patientAvatar from "../../../assets/images/doctor/patient_avatar.png";
const PatientSummary = ({ patient }) => (
    <>
        <img src={patientAvatar} alt={patient.name} className="h-[50px] w-[50px] shrink-0 rounded-full object-cover" />
        <div className="flex w-full flex-col gap-1 px-1.5 font-poppins text-dim-grey">
            <span className="truncate text-lg 640:text-xl">{patient.name}</span>
            <span className="text-base 640:text-lg">Age : {patient.age}</span>
        </div>
    </>
);

export default PatientSummary;
