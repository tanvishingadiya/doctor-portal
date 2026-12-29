// -------------------------------------------------------- All imports ----------------------------------------------------//
import { Link } from "react-router-dom";
import arrowIcon from "../../../assets/icons/auth/arrow.svg";

const BackLink = ({ href = "#", text = "Back to role selection", onClick }) => {
  // With an onClick handler it is a button, otherwise it is a link to another page
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="mt-3 inline-flex cursor-pointer items-center justify-center gap-2 text-sm font-normal text-cool-gray transition-colors hover:text-sambucus 768:mt-4 768:text-base 1024:mt-4.75 1024:text-lg"
      >
        <img src={arrowIcon} alt="" className="w-4 768:w-5 1024:w-6" />
        <span>{text}</span>
      </button>
    );
  }

  return (
    <Link
      to={href}
      className="mt-3 inline-flex cursor-pointer items-center justify-center gap-2 text-sm font-normal text-cool-gray transition-colors hover:text-sambucus 768:mt-4 768:text-base 1024:mt-4.75 1024:text-lg"
    >
      <img src={arrowIcon} alt="" className="w-4 768:w-5 1024:w-6" />
      <span>{text}</span>
    </Link>
  );
};

export default BackLink;