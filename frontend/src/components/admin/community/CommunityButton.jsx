// -------------------------------------------------------- All Imports ---------------------------------------------------- //
import Button from "../../common/Button.jsx";

// -------------------------------------------------------- Button Styles ---------------------------------------------------- //

// Background and text color options for buttons across the community page
const looks = {
  primary: "bg-biloxi-blue text-white hover:bg-pontoon",
  light: "bg-soothing-baby-blue text-black",
  coral: "bg-lively-coral text-white",
  danger: "bg-whero-red text-white",
  cancel: "bg-snowbank border border-cerebral-grey text-black",
};

// Padding and font sizing depending on whether the button is inside a panel or a popup
const sizes = {
  panel: "py-[18px] font-lato font-normal text-xl leading-6",
  popup: "px-5 py-2 font-poppins font-normal text-xl leading-[30px]",
};

// -------------------------------------------------------- Component ---------------------------------------------------- //

const CommunityButton = ({ children, look = "primary", size = "panel", className = "", ...rest }) => {
  return (
    // Wraps the shared Button component without its default preset styles so our look and size classes apply cleanly
    <Button
      shine
      variant="unstyled"
      size="unstyled"
      className={`cursor-pointer rounded-[15px] ${looks[look]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {children}
    </Button>
  );
};

export default CommunityButton;