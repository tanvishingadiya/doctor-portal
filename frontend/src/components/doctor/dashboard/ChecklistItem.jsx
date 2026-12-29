//---------------------Checklist Item----------------//

// Import the checkmark icon shown inside the circle.
import whiteCheckIcon from "../../../assets/icons/auth/white_check.svg";

// Display one checklist item in the dashboard.
const ChecklistItem = (props) => {
  return (
    <p className="flex items-center gap-12">
      {/* Apply the circle design received through circleClass. */}
      <span
        className={
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full " +
          props.circleClass
        }
      >
        {/* Show the white checkmark icon inside the circle. */}
        <img src={whiteCheckIcon} alt="" className="h-3.5 w-3.5" />
      </span>

      {/* Display the checklist item text received through props. */}
      {props.text}
    </p>
  );
};

export default ChecklistItem;
