// Shared checkbox; can render the browser checkbox or a custom checked icon.
const CommonCheckbox = ({
  checked,
  onChange,
  children,
  className = "",
  inputClassName = "h-[20px] w-[20px] accent-(--color-primaryBlue)",
  checkedIcon,
  boxClassName = "h-[24px] w-[24px]",
  ...inputProps
}) => (
  <label className={`inline-flex cursor-pointer items-center gap-3 ${className}`}>
    <input
      type="checkbox"
      checked={checked}
      onChange={onChange}
      className={checkedIcon ? "peer sr-only" : inputClassName}
      {...inputProps}
    />
    {checkedIcon && (
      <span
        aria-hidden="true"
        className={`flex shrink-0 items-center justify-center ${boxClassName} peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-azure-blue`}
      >
        <img
          src={checkedIcon}
          alt=""
          className={`h-[20px] w-[20px] ${checked ? "opacity-100" : "opacity-0"}`}
        />
      </span>
    )}
    {children && <span>{children}</span>}
  </label>
);

export default CommonCheckbox;
