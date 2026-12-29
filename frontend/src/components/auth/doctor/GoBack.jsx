import { useNavigate } from "react-router-dom";
import arrowIcon from "../../../assets/icons/auth/arrow.svg";

export default function GoBack({ to, onClick, label = "Go back", className = "" }) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (to) {
      navigate(to);
    } else {
      navigate(-1); // Goes back to the previous history entry
    }
  };

  return (
    <div className={`flex h-[24px] items-center ${className}`}>
      <button
        type="button"
        onClick={handleClick}
        className="flex h-[24px] cursor-pointer items-center gap-[18px] border-none bg-transparent p-0 outline-none transition-opacity hover:opacity-80"
      >
        <img
          src={arrowIcon}
          alt="Arrow Left"
          className="h-[24px] w-[24px] shrink-0 object-contain"
        />
        <span className="shrink-0 text-center font-lato text-[18px] font-normal leading-[22px] text-community-gray">
          {label}
        </span>
      </button>
    </div>
  );
}
