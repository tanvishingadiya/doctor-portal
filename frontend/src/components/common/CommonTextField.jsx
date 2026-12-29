// Shared native input/textarea wrapper; callers provide their own styling.
const CommonTextField = ({ as: Element = "input", className = "", ...props }) => (
  <Element className={`min-w-0 outline-none ${className}`} {...props} />
);

export default CommonTextField;
