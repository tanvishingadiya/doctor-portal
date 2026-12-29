// -------------------------------------------------------- All imports ----------------------------------------------------//
import searchIcon from "../../../assets/icons/general/search.svg";

// -------------------------------------------------------- Constants ----------------------------------------------------//

// "fixed" = the default look (fixed 476px x 64px box), "fluid" = full width of its parent, the height comes from the padding
const variantStyles = {
    fixed: "h-[48px] w-full min-w-0 py-3 420:w-full 420:max-w-[476px] 768:h-[64px]",
    fluid: "w-full min-w-0 py-3 1024:py-4.75",
};

const SearchInput = ({
    value,
    onChange,
    placeholder = "Search",
    variant = "fixed",
    borderClassName = "border-radiant-moon",
    className = "",
}) => {
    return (
        <label
            className={`flex cursor-text items-center gap-3 rounded-[14px] border bg-white px-3.5 ${variantStyles?.[variant] ?? variantStyles.fixed} ${borderClassName} ${className}`}
        >
            <img
                src={searchIcon}
                alt=""
                className="size-6 shrink-0"
            />

            <input
                type="text"
                value={value}
                onChange={(e) => onChange?.(e?.target?.value)}
                placeholder={placeholder}
                className="w-full min-w-0 bg-transparent font-lato text-base text-black outline-none placeholder:text-dim-grey"
            />
        </label>
    );
};

export default SearchInput;