//---------------------Imports----------------//
import Button from "../../common/Button";

//---------------------Save Button----------------//
const SaveButton = ({
  label = "Save Changes",
  disabled = false,
  variant = "default",
  type = "submit",
  onClick,
}) => {
  // Center the button for these two profile sections
  const isCenteredProfile =
    variant === "professional-profile" ||
    variant === "credentials-profile";

  const containerClassName = isCenteredProfile
    ? "flex justify-center"
    : "flex justify-end";

  // Button size based on the selected variant
  const buttonLayoutClassName =
    variant === "professional-profile"
      ? "h-[60px] w-full max-w-[218px] rounded-[15px] px-6 py-3 font-lato text-xl font-normal leading-[30px]"
      : variant === "credentials-profile"
        ? "h-[60px] w-full rounded-[15px] px-6 py-3 font-lato text-xl font-normal leading-[30px] 640:w-[32%] 640:max-w-[218px] 1024:w-[17%] 1024:max-w-[218px]"
        : "min-h-[44px] w-full rounded-lg px-6 py-3 text-sm font-medium 640:w-auto 640:min-w-[144px] 640:text-base";

  const buttonClassName = `cursor-pointer bg-biloxi-blue text-white transition-colors hover:bg-medium-persian-blue focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${buttonLayoutClassName}`;

  return (
    <div className={containerClassName}>
      <Button
        type={type ?? "submit"}
        disabled={disabled}
        onClick={onClick}
        shine
        variant="unstyled"
        size="unstyled"
        className={buttonClassName}
      >
        {label}
      </Button>
    </div>
  );
};

export default SaveButton;
