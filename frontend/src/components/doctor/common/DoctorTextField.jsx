// Doctor portal text input and textarea with consistent caret styling.
const DoctorTextField = ({ as: Element = "input", className = "", ...props }) => (
  <Element
    className={`w-full caret-black outline-none ${className}`}
    {...props}
  />
);

export default DoctorTextField;
