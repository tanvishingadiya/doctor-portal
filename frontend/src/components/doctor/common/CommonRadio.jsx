// Shared radio input that lets pages provide their own label and styling.
const CommonRadio = ({
  checked,
  onChange,
  name,
  value,
  children,
  className = "",
  contentClassName = "",
  inputClassName = "h-[20px] w-[20px] accent-(--color-primaryBlue)",
  ...inputProps
}) => (
  <label className={`cursor-pointer items-center gap-3 ${className}`}>
    <input
      type="radio"
      name={name}
      value={value}
      checked={checked}
      onChange={onChange}
      className={inputClassName}
      {...inputProps}
    />
    {children && <span className={contentClassName}>{children}</span>}
  </label>
);

export default CommonRadio;
