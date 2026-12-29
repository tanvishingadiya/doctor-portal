import PanelCard from "../common/PanelCard";
import allergyIcon from "../../../assets/icons/doctor/safety_allergy.svg";
import interactionIcon from "../../../assets/icons/doctor/safety_interaction.svg";
import duplicateIcon from "../../../assets/icons/doctor/safety_duplicate.svg";

const SAFETY_TONES = {
    allergy: { title: "Allergy Alert", boxClass: "border-flirt-alert bg-[#FEEBEA]", titleClass: "text-firebrick-red", icon: allergyIcon },
    interaction: { title: "Drug Interaction Warning", boxClass: "border-[#E39D04] bg-[#FEF8EA]", titleClass: "text-orange-outburst", icon: interactionIcon },
    duplicate: { title: "Duplicate Therapy Alert", boxClass: "border-[#B6561A] bg-[#FEEDE3]", titleClass: "text-burnt-amber", icon: duplicateIcon },
};


const SafetyPanel = ({ alerts }) => {
    return (
        <PanelCard title="Patient Safety Panel">
            {alerts.length === 0 ? (
                <p className="m-0 font-lato text-sm text-dim-grey">No safety alerts for this patient.</p>
            ) : (
                <div className="flex flex-col gap-4">
                    {alerts.map((alert) => {
                        const tone = SAFETY_TONES[alert.type];

                        return (
                            <div key={alert.id} role="alert" className={`flex flex-col gap-1.5 rounded-[8px] border p-4 ${tone.boxClass}`}>
                                <div className={`flex items-center gap-3 font-poppins text-[15px] font-medium ${tone.titleClass}`}>
                                    <img src={tone.icon} alt="" aria-hidden="true" className="h-5 w-5 shrink-0" />
                                    {tone.title}
                                </div>
                                <div className="flex flex-col gap-1 pl-8 font-poppins text-[13px] text-black">
                                    <span>{alert.name}</span>
                                    <span>{alert.message}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </PanelCard>
    );
};

export default SafetyPanel;
