import InfoRow, { InfoCard } from "../common/InfoRow";
import PatientSummary from "../common/PatientSummary";
import TagList from "../common/TagList";

const PatientInfoCard = ({ patient, profile }) => {
    const { contact } = profile;

    return (
        <InfoCard>
            <div className="flex items-center gap-4 border-b border-bellflower-blue px-3 py-[15px] 640:gap-6 640:px-5">
                <PatientSummary patient={patient} />
            </div>

            <InfoRow label="Medical Conditions">
                <TagList items={profile.conditions} />
            </InfoRow>

            <InfoRow label="Allergies">
                <TagList items={profile.allergies} />
            </InfoRow>

            <InfoRow label="Current Medications">
                <TagList items={profile.medications} />
            </InfoRow>

            <InfoRow label="Risk Indicator">
                <TagList items={profile.risks} variant="danger" />
            </InfoRow>

            <InfoRow label="Contact Info">
                {contact ? (
                    <div className="flex flex-col items-start gap-2 font-lato text-base">
                        <span className="pl-1 text-black">
                            {contact.name} • {contact.relation}
                        </span>
                        <a
                            href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}
                            className="cursor-pointer bg-ghost-blue py-[7px] pl-1 pr-2.5 text-blue-oblivion no-underline hover:underline"
                        >
                            {contact.phone}
                        </a>
                    </div>
                ) : (
                    <p className="m-0 font-lato text-base text-dim-grey">
                        None reported
                    </p>
                )}
            </InfoRow>
        </InfoCard>
    );
};

export default PatientInfoCard;
