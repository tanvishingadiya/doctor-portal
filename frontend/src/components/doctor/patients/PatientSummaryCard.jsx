// Imports
import patientAvatar from "../../../assets/images/doctor/patient_avatar.png";

// Patient profile summary card displayed on the overview page.
const PatientSummaryCard = ({ patient }) => (
    <section className="box-border w-full min-w-0 rounded-2xl bg-himalayan-white p-3 sm:p-4 2xl:h-[157px] 2xl:max-w-[588px] 2xl:px-[10px] 2xl:py-[20px]">
        <div className="box-border flex min-w-0 items-center gap-4 rounded-[10px] border border-lilac-murmur bg-white p-[14px] sm:gap-6 2xl:h-[117px]">
            {/* Patient avatar */}
            <img
                src={patientAvatar}
                alt=""
                className="h-[50px] w-[50px] shrink-0 rounded-full object-cover"
            />

            {/* Patient name, status badges, and basic information */}
            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 2xl:min-h-[30px]">
                    <h2 className="font-poppins text-[18px] font-medium leading-[30px] text-black 2xl:text-[20px]">
                        {patient.name}
                    </h2>

                    <div className="flex flex-wrap items-center gap-2 sm:gap-5">
                        <span className="inline-flex h-[26px] items-center justify-center rounded-full bg-red-100 px-[10px] font-lato text-[12px] font-normal leading-[14px] text-red-700">
                            Stroke Risk
                        </span>
                        <span className="inline-flex h-[26px] items-center justify-center rounded-full bg-blue-50 px-[10px] font-lato text-[12px] font-normal leading-[14px] text-blue-600">
                            Insured
                        </span>
                    </div>
                </div>

                {/* Vertical separators between the patient's details */}
                <div className="flex flex-wrap items-center gap-3 px-1.5 font-lato text-[16px] font-medium leading-[19px] text-gray-navy sm:gap-5">
                    <span>Age : {patient.age}</span>
                    <span aria-hidden="true" className="h-[25px] w-px shrink-0 bg-lilac-murmur" />
                    <span>{patient.gender}</span>
                    <span aria-hidden="true" className="h-[25px] w-px shrink-0 bg-lilac-murmur" />
                    <span>{patient.id}</span>
                </div>
            </div>
        </div>
    </section>
);

export default PatientSummaryCard;
