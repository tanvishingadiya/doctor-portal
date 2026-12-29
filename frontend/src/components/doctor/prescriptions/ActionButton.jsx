import { Link } from "react-router-dom";

const variants = {
    primary: "border border-biloxi-blue bg-biloxi-blue text-white hover:bg-medium-persian-blue",
    secondary: "border border-biloxi-blue bg-chrome-white-e8f2fa text-biloxi-blue hover:bg-azureish-white",
};


const ActionButton = ({ to, type = "button", variant = "primary", className = "", children, ...rest }) => {
    const classes = `inline-flex h-12 items-center justify-center gap-2 rounded-[10px] px-6 font-lato text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-biloxi-blue/40 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`;

    if (to) {
        return (
            <Link to={to} className={classes} {...rest}>
                {children}
            </Link>
        );
    }

    return (
        <button type={type} className={classes} {...rest}>
            {children}
        </button>
    );
};

export default ActionButton;