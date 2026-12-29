// ------------------------------ All imports ---------------------------------//
import { useNavigate } from 'react-router-dom';
import back_button from '../../../assets/icons/patient/back_button.svg';
import search_icon from '../../../assets/icons/general/search.svg';
import view_all_icon from '../../../assets/icons/patient/blue_view_right.svg';
import standardPatientAvatar from '../../../assets/images/doctor/patient_avatar.png';

// ------------------------------ Tag styles -----------------------------------//
export const TAG_STYLES = {
    story: 'text-ivy-league bg-placebo-turquoise',
    media: 'text-deep-blue bg-alice-blue',
    article: 'text-rabbit-ear-iris bg-cloud-break',
    webinar: 'text-tennis-court bg-fatback',
    event: 'text-quite-red bg-sefid-white',
    discussion: 'text-bucolic-green bg-azure-mist',
    group: 'text-deep-blue bg-alice-blue-f0f9ff',
};

// Renders a compact label using its category colors from TAG_STYLES.
// Unknown types fall back to the story colors so the badge always has a style.
export const TagBadge = ({ label, type = 'story' }) => {
  // Uses the story style when the supplied tag type has no matching style.
    const badgeStyle = TAG_STYLES[type] || TAG_STYLES.story;
    
    return (
    <div
    className={`inline-flex items-center justify-center w-fit h-fit rounded-[24px] gap-[10px] py-[6px] px-[10px] shrink-0 whitespace-nowrap ${badgeStyle}`}
    >
        <span className="font-lato font-normal text-[clamp(10px,1vw,12px)] flex items-center justify-center">
        {label}
        </span>
    </div>
    );
};

// Shows a community member's avatar, name, time, and optional category tag.
// The className prop lets callers adjust the layout without duplicating markup.
export const AuthorHeader = ({
    author,
    time,
    tag,
    tagType,
    className = '',
}) => (
<div className={`flex justify-between items-start gap-2 ${className}`}>
    <div className="flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-full overflow-hidden flex items-center justify-center shrink-0">
            <img
            src={standardPatientAvatar}
            alt={author}
            className="w-full h-full object-cover"
            loading="lazy"
            />
        </div>
        <div className="font-lato">
            <h4 className="font-semibold text-black text-[clamp(13px,1.5vw,15px)]">
                {author}
            </h4>
            <time className="block text-[clamp(10px,1vw,11px)] font-medium text-black mt-0.5">
                {time}
            </time>
        </div>
    </div>
    {tag && <TagBadge label={tag} type={tagType} />}
</div>
);

// Reusable accessible button for an icon and an optional numeric count.
// The caller supplies its click action, accessible label, and optional classes.
export const InteractionButton = ({
    icon,
    label,
    count,
    onClick,
    iconClass = '',
    hoverClass = '',
}) => (
<button
    type="button"
    onClick={onClick}
    aria-label={label}
    className={`font-lato flex items-center gap-1.5 transition-colors ${hoverClass}`}
>
    <img
    src={icon}
    alt=""
    aria-hidden="true"
    className={iconClass || 'w-4 h-4'}
    />
    {count !== undefined && <span>{count}</span>}
</button>
);

// Returns to the previous route by default; onClick can override that behavior.
export const BackButton = ({ label = 'Back', onClick }) => {
    const navigate = useNavigate();
  // Uses the supplied callback when present, otherwise returns to the prior route.
    const handleBack = onClick || (() => navigate(-1));
    
    return (
    <div className="flex justify-end mb-4">
        <button
        type="button"
        onClick={handleBack}
        className="font-lato flex items-center gap-[9px] text-[clamp(16px,1.5vw,18px)] text-azul font-normal cursor-pointer"
        >
        <img src={back_button} alt="" aria-hidden="true" className="w-5"/>
        <span>{label}</span>
        </button>
    </div>
    );
};

// Displays a View all control. A callback takes priority over route navigation.
// Missing or empty destinations leave the button without navigation behavior.
export const ViewAllLink = ({
    to,
    label = 'View all',
    onClick,
    className = '',
}) => {
    const navigate = useNavigate();
    const handleClick = (e) => {
        if (onClick) {
            onClick(e);
        } else if (to && to.trim()) {
            navigate(to);
        }
    };
    
    return (
    <button
    type="button"
    onClick={handleClick}
    className={`font-lato text-[clamp(18px,1.5vw,20px)] font-semibold text-azul flex items-center gap-[4px] cursor-pointer ${className}`}
    >
        {label}
        <img
        src={view_all_icon}
        alt=""
        aria-hidden="true"
        className="w-[clamp(16px,1.5vw,20px)] aspect-square object-contain"
        />
    </button>
    );
};

// Shared search field with pill, overlay, and inline box layouts.
// Set readOnly to false and provide onChange when the field should accept input.
export const SearchBar = ({
    value = '',
    placeholder = 'Search...',
    variant = 'pill',
    className = '',
    readOnly = true,
    onChange,
}) => {
  // Selects the input layout based on the requested variant.
    const isBox = variant === 'box';
    const isPill = variant === 'pill';
    
    return (
    <div
    className={`${
        isBox
        ? 'flex items-center gap-[10px] p-[14px] bg-white rounded-[14px] border border-bellflower-blue'
        : 'relative'
    } ${className}`}
    >
        <img
        src={search_icon}
        alt=""
        aria-hidden="true"
        className={
            isBox
            ? 'w-5 h-5 shrink-0'
            : `absolute ${
                isPill ? 'left-3 top-2.5 w-4 h-4' : 'left-4 top-3.5 w-5 h-5'
            }`
        }
        />
        <input
        type="search"
        value={value}
        readOnly={readOnly}
        onChange={onChange}
        placeholder={placeholder}
        aria-label={placeholder}
        className={
            isBox
            ? 'font-lato font-normal text-[clamp(14px,1.5vw,16px)] w-full bg-transparent text-dim-grey placeholder:text-dim-grey focus:outline-none'
            : `pointer-events-none font-poppins w-full bg-white border border-bellflower-blue text-[clamp(12px,1.5vw,14px)] text-cursed-grey placeholder-cursed-grey focus:outline-none ${
                isPill ? 'pl-9 pr-4 py-2 rounded-full' : 'pl-12 pr-4 py-3 rounded-xl'
            }`
        }
        />
    </div>
    );
};
