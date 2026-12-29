import arrowIcon from "../../../assets/icons/auth/arrow.svg";

export const BackToRoleSelection = ({
  onClick,
  className = '',
  size = 'lg', // 'lg' = current look, 'sm' = compact (patient page)
}) => {
  const sizes = {
    lg: { wrapper: 'gap-5 text-[24px]', icon: 28 },
    sm: { wrapper: 'gap-3 text-sm 768:text-base', icon: 20 },
  };
  const s = sizes[size] || sizes.lg;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center font-lato font-normal text-cool-gray transition-colors hover:text-charcoal-gray ${s.wrapper} ${className}`}
    >
      <img
        src={arrowIcon}
        alt="Back"
        width={s.icon}
        height={s.icon}
        className="object-contain"
        aria-hidden="true"
      />

      <span className="1024:text-[18px] 768:text-[16px]">Back to role selection</span>
    </button>
  );
};

export default BackToRoleSelection;
