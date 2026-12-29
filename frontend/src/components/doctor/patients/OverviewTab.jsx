//imports
import OverviewBadge from "./OverviewBadge";

// Badge colours based on the displayed patient information.
const BADGE_TONES = {
    Active: "green",
    Controlled: "green",
    Moderate: "amber",
    Stable: "blue",
    Chronic: "red",
    Mild: "yellow",
    Severe: "red",
};

// Medication frequency badge colours.
const FREQUENCY_TONES = {
    "Once daily": "green",
    "As needed": "amber",
};

// Row heights used by the Overview cards on larger screens.
const ROW_HEIGHTS = {
    sm: "2xl:min-h-[96px]",
    md: "2xl:min-h-[104px]",
    lg: "2xl:min-h-[146px]",
};

// common styling for labels and values inside cards.
const OVERVIEW_LABEL =
    "font-lato text-base font-medium leading-[19px] text-dim-grey";

const OVERVIEW_VALUE =
    "break-words font-lato text-sm font-normal leading-[17px] text-black";

const NOTE = "font-lato text-sm text-royal-nightcore";

// Creates a card with a heading and a white content area.
const OverviewCard = ({ title, className = "", children }) => (
    <section
        className={`flex min-w-0 flex-col gap-[19px] rounded-2xl bg-himalayan-white px-2.5 py-5 ${className}`}
    >
        <h3 className="flex min-h-[49px] items-center px-1 font-poppins text-lg font-medium leading-[30px] text-black 2xl:text-[20px]">
            {title}
        </h3>

        <div className="flex flex-1 flex-col rounded-[14px] bg-white px-2.5 pb-5 pt-2.5">
            {children}
        </div>
    </section>
);

// Creates an individual row inside an Overview card.
const OverviewRow = ({ height = "md", className = "", children }) => (
    <div
        className={`flex min-w-0 flex-col justify-center gap-3 border-b border-bellflower-blue px-4 py-3 last:border-b-0 2xl:px-5 2xl:py-2.5 ${ROW_HEIGHTS[height]} ${className}`}
    >
        {children}
    </div>
);

// Displays a label and its corresponding value inside a card row.
const InfoRow = ({ label, value, height, className = "", children }) => (
    <OverviewRow height={height} className={className}>
        <p className={OVERVIEW_LABEL}>{label}</p>

        {children ?? <p className={OVERVIEW_VALUE}>{value}</p>}
    </OverviewRow>
);

// Displays a condition or allergy name with an optional coloured badge and note.
const ConditionRow = ({ name, badge, note }) => (
    <OverviewRow>
        <p className={OVERVIEW_LABEL}>{name}</p>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
            {badge && <OverviewBadge tone={BADGE_TONES[badge]}>{badge}</OverviewBadge>}

            {note && (
                <span className={`${NOTE} ${badge ? "2xl:px-[23px]" : ""}`}>
                    {note}
                </span>
            )}
        </div>
    </OverviewRow>
);

// Displays medication name, dose, frequency badge, and current status.
const MedicationRow = ({
    name,
    dose,
    frequency,
    frequencyTone,
    status,
}) => (
    <OverviewRow height="lg">
        <div className="flex min-w-0 flex-col gap-2.5">
            <div className="flex flex-wrap items-baseline gap-x-[18px] gap-y-1">
                <span className={OVERVIEW_LABEL}>{name}</span>

                <span className="font-lato text-base font-medium text-royal-nightcore 2xl:text-[20px]">
                    {dose}
                </span>
            </div>

            <div>
                <OverviewBadge tone={FREQUENCY_TONES[frequency]}>
                    {frequency}
                </OverviewBadge>
            </div>

            <div className="flex items-center gap-3">
                <span
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 rounded-full bg-liberty-green"
                />

                <span className="font-poppins text-base font-normal text-dim-grey 2xl:text-[20px]">
                    {status}
                </span>
            </div>
        </div>
    </OverviewRow>
);

// Displays two cards side by side on larger screens.
const PAIR = "grid grid-cols-1 gap-4 sm:grid-cols-2";

// Main Overview tab containing all patient information cards.
const OverviewTab = ({ patient }) => {
    const {
        contact,
        vaccines,
        emergencyContact,
        insurance,
        medications,
        chronicConditions,
        medicalConditions,
        allergies,
        recentVisit,
    } = {
        contact: {
            phone: patient.phone || "—",
            email: patient.email || "—",
            address: [patient.full_address, patient.location_state || patient.state, patient.zipcode, patient.country].filter((value) => value && value !== "—").join(", ") || "Not recorded",
            insuranceProvider: patient.has_insurance === true ? "Covered" : patient.has_insurance === false ? "Not covered" : "Not recorded",
        },
        vaccines: [],
        emergencyContact: [["Contact Name", patient.emergency_contact_name || "Not recorded"], ["Phone Number", patient.emergency_contact_number || "Not recorded"]],
        insurance: [["Coverage", patient.has_insurance === true ? "Covered" : patient.has_insurance === false ? "Not covered" : "Not recorded"]].map(([label, value]) => ({ label, value })),
        medications: [],
        chronicConditions: (patient.conditions || []).map((name) => ({ name })),
        medicalConditions: (patient.conditions || []).map((name) => ({ name })),
        allergies: (patient.allergies || []).map((name) => ({ name })),
        recentVisit: [],
    };

    return (
        <div className="grid w-full min-w-0 grid-cols-1 items-start gap-4 2xl:grid-cols-[752fr_774fr]">
            {/* Left column */}
            <div className="flex min-w-0 flex-col gap-4 2xl:gap-[30px]">

                {/* Patient's personal and contact information */}
                <OverviewCard title="Demographics">
                    <InfoRow label="Full Name" value={patient.name} height="sm" />

                    <div className="grid grid-cols-1 border-b border-bellflower-blue sm:grid-cols-3 sm:divide-x sm:divide-bellflower-blue">
                        <InfoRow
                            label="Age"
                            value={patient.age}
                            height="sm"
                            className="border-b-0"
                        />

                        <InfoRow
                            label="Gender"
                            value={patient.gender}
                            height="sm"
                            className="border-b-0"
                        />

                        <InfoRow
                            label="Patient ID"
                            value={patient.id}
                            height="sm"
                            className="border-b-0"
                        />
                    </div>

                    <InfoRow label="Phone Number" value={contact.phone} height="sm" />
                    <InfoRow label="Email" value={contact.email} height="sm" />
                    <InfoRow label="Address" value={contact.address} height="sm" />
                    <InfoRow
                        label="Insurance Provider"
                        value={contact.insuranceProvider}
                        height="sm"
                    />
                </OverviewCard>

                {/* Insurance and medication cards */}
                <div className={`${PAIR} 2xl:grid-cols-[376fr_356fr] 2xl:gap-[21px]`}>
                    <OverviewCard title="Emergency Contact" className="h-full">
                        {insurance.map(({ label, value, badge }) => (
                            <InfoRow key={label} label={label} value={value}>
                                {badge && (
                                    <div>
                                        <OverviewBadge tone={BADGE_TONES[badge]}>
                                            {badge}
                                        </OverviewBadge>
                                    </div>
                                )}
                            </InfoRow>
                        ))}
                    </OverviewCard>

                    <OverviewCard title="Current Medications" className="h-full">
                        {!medications.length && <p className="px-4 py-3 font-lato text-sm text-dim-grey">No current medication data is recorded.</p>}
                        {medications.map((medication) => (
                            <MedicationRow
                                key={medication.name}
                                {...medication}
                            />
                        ))}
                    </OverviewCard>
                </div>
            </div>

            {/* Right column */}
            <div className="flex min-w-0 flex-col gap-4 2xl:gap-[30px]">

                {/* Vaccination and emergency contact information */}
                <div className={`${PAIR} 2xl:gap-[23px]`}>
                    <OverviewCard title="Vaccination History" className="h-full">
                        {!vaccines.length && <p className="px-4 py-3 font-lato text-sm text-dim-grey">No vaccination records are available.</p>}
                        {vaccines.map(([name, date]) => (
                            <OverviewRow key={name}>
                                <p className={OVERVIEW_LABEL}>{name}</p>

                                <div>
                                    <OverviewBadge tone="blue">
                                        {date}
                                    </OverviewBadge>
                                </div>
                            </OverviewRow>
                        ))}
                    </OverviewCard>

                    <OverviewCard title="Emergency Contact" className="h-full">
                        {emergencyContact.map(([label, value]) => (
                            <InfoRow
                                key={label}
                                label={label}
                                value={value}
                            />
                        ))}
                    </OverviewCard>
                </div>

                {/* Chronic and other medical conditions */}
                <div className={`${PAIR} 2xl:gap-[23px]`}>
                    <OverviewCard title="Chronic Conditions" className="h-full">
                        {!chronicConditions.length && <p className="px-4 py-3 font-lato text-sm text-dim-grey">No conditions recorded.</p>}
                        {chronicConditions.map((condition) => (
                            <ConditionRow
                                key={condition.name}
                                {...condition}
                            />
                        ))}
                    </OverviewCard>

                    <OverviewCard title="Medical Conditions" className="h-full">
                        {!medicalConditions.length && <p className="px-4 py-3 font-lato text-sm text-dim-grey">No conditions recorded.</p>}
                        {medicalConditions.map((condition) => (
                            <ConditionRow
                                key={condition.name}
                                {...condition}
                            />
                        ))}
                    </OverviewCard>
                </div>

                {/* Allergy details and recent visit information */}
                <div className={`${PAIR} 2xl:gap-[23px]`}>
                    <OverviewCard title="Allergies" className="h-full">
                        {!allergies.length && <p className="px-4 py-3 font-lato text-sm text-dim-grey">No allergies recorded.</p>}
                        {allergies.map((allergy) => (
                            <ConditionRow
                                key={allergy.name}
                                {...allergy}
                            />
                        ))}
                    </OverviewCard>

                    <OverviewCard title="Recent Visit" className="h-full">
                        {!recentVisit.length && <p className="px-4 py-3 font-lato text-sm text-dim-grey">Recent appointment details appear in Patient History.</p>}
                        {recentVisit.map(([label, value]) => (
                            <InfoRow
                                key={label}
                                label={label}
                                value={value}
                            />
                        ))}
                    </OverviewCard>
                </div>
            </div>
        </div>
    );
};

export default OverviewTab;
