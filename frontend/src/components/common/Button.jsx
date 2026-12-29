import { useState } from "react";

const variants = {
  primary: "bg-biloxi-blue text-white hover:bg-biloxi-blue",
  outline: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
  unstyled: "",
};

const sizes = {
  sm: "px-4 py-2 text-xs",
  md: "px-8 py-2.5 text-xs",
  lg: "px-10 py-3 text-sm",
  unstyled: "",
};

const Button = ({
  children,
  variant = "primary",
  size = "md",
  type = "button",
  shine = false,
  className = "",
  onMouseEnter,
  onMouseLeave,
  ...rest
}) => {
  const [shineActive, setShineActive] = useState(false);
  const shineClasses = shine ? "relative overflow-hidden" : "";

  return (
    <button
      type={type}
      className={`rounded-[15px] font-medium transition-colors disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${shineClasses} ${className}`}
      onMouseEnter={(event) => {
        if (shine) {
          setShineActive(true);
        }

        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        setShineActive(false);
        onMouseLeave?.(event);
      }}
      {...rest}
    >
      {children}

      {shine && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 w-1/3 skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.45),transparent)] transition-all duration-1500 ease-in-out ${shineActive ? "translate-x-[450%]" : "-translate-x-full"}`}
        />
      )}
    </button>
  );
};

export default Button;

