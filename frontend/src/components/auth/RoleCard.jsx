const RoleCard = ({ role, title, description, icon, onClick }) => {
    const themes = {
        patient: {
            card: "bg-linear-to-b from-patient-start to-patient-end border-somewhere-in-a-fairytale",
            iconBox: "bg-placebo-purple",
            text: "text-white",
        },
        doctor: {
            card: "bg-linear-to-b from-doctor-start to-doctor-end border-clear-sky",
            iconBox: "bg-bright-dusk",
            text: "text-deutzia-white",
        },
        support: {
            card: "bg-linear-to-b from-support-start to-support-end border-egg-yolk",
            iconBox: "bg-eternal-white",
            text: "text-deutzia-white",
        },
        admin: {
            card: "bg-linear-to-b from-admin-start to-admin-end border-green-trance",
            iconBox: "bg-touch-of-mint",
            text: "text-deutzia-white",
        },
    };

    const theme = themes[role];

    return (
        <div className="flex w-full min-w-0 items-center justify-center 1024:h-87.5">
            <button
                type="button"
                onClick={onClick}
                className={`${theme?.card} group flex h-75 w-full max-w-75 shrink-0 cursor-pointer flex-col items-center justify-start rounded-[18px] border p-5 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl 1024:hover:z-10 1024:hover:h-87.5 1024:hover:w-87.5 1024:hover:max-w-87.5 1024:hover:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-biloxi-blue active:scale-[0.98]`}
            >
                <div className="flex w-full flex-col items-center gap-4.5 py-5">
                    <div className="flex flex-col items-center gap-6">
                        <div className={`${theme?.iconBox} flex size-15 items-center justify-center rounded-lg shadow-xs transition-all duration-300 1024:group-hover:size-17.5`}>
                            <img src={icon} alt={`${title} Icon`} className="size-10 object-contain" />
                        </div>
                        <h3 className={`${theme?.text} font-poppins text-[28px] font-semibold leading-[1.5] transition-all duration-300 [text-shadow:0_1px_3px_#00000040] 1024:group-hover:text-[30px]`}>
                            {title}
                        </h3>
                    </div>
                    <p className={`${theme?.text} w-full text-center font-lato text-base font-medium leading-[19px] transition-all duration-300 [text-shadow:0_1px_3px_#00000040] 1024:group-hover:text-lg 1024:group-hover:leading-[22px]`}>
                        {description}
                    </p>
                </div>
            </button>
        </div>
    );
};

export default RoleCard;