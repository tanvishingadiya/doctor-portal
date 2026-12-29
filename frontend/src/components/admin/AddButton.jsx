// -------------------------------------------------------- All imports ----------------------------------------------------//
import plusIcon from "../../assets/icons/admin/plus_icon.svg";

const AddButton = ({ label = "Add", onClick, className = "" }) => {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[15px] bg-biloxi-blue px-5 py-3 font-lato text-base text-white transition-colors hover:bg-atlantic-mystique focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biloxi-blue 420:w-auto 768:px-7 768:py-4 768:text-xl ${className}`}
        >
            <img src={plusIcon} alt="" aria-hidden="true" className="size-6 shrink-0" />
            <span className="whitespace-nowrap">{label}</span>
        </button>
    );
};

export default AddButton;