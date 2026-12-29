// Clickable icon (eye, flag, close ...). `icon` is an imported svg url.
// size: 21 (box is the same size as the icon), 24 or 28 (default, in a 32px box)
// showTitle: false removes the hover tooltip (aria-label stays)
// hoverClassName: pass "" to remove the gray hover
const IconButton = ({ icon, label, size = 28, onClick, className = "", showTitle = true, hoverClassName = "hover:bg-black/5" }) => {
    const iconSizeClass = { 21: "size-5.25", 24: "size-6" }[size] ?? "size-7";
    const boxSizeClass = size === 21 ? "h-5.25 w-5.25" : "h-8 w-8";

    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            title={showTitle ? label : undefined}
            className={`flex shrink-0 cursor-pointer items-center justify-center rounded transition-colors ${boxSizeClass} ${hoverClassName} ${className}`}
        >
            <img src={icon} alt="" className={iconSizeClass} />
        </button>
    );
};

export default IconButton;