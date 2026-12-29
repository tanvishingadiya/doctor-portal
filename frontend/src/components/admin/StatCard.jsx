const statCardThemes = {
    peach: {
        background: "var(--color-peach-cream)",
        border: "var(--color-peach-puff)",
        iconBackground: "var(--color-peach-puff)",
        iconColor: "var(--color-burning-trail)",
    },
    mint: {
        background: "var(--color-mint-whisper)",
        border: "var(--color-honeydew-green)",
        iconBackground: "var(--color-honeydew-green)",
        iconColor: "var(--color-luxury-green)",
    },
    lavender: {
        background: "var(--color-lavender-haze)",
        border: "var(--color-lavender-pink)",
        iconBackground: "var(--color-blue-chalk)",
        iconColor: "#4C1D95",
    },
    blue: {
        background: "#EFF6FF",
        border: "#FFFFFF",
        iconBackground: "#DBEAFE",
        iconColor: "var(--color-deep-blue)",
    },
};

const StatCard = ({
    icon,
    title,
    value,
    description,
    color = "peach",
    theme,
}) => {
    const styles = {
        ...(statCardThemes[color] ?? statCardThemes.peach),
        ...theme,
    };

    return (
        <article
            className="@container relative mx-auto aspect-[370/225] min-h-[190px] w-full min-w-0 max-w-[370px] rounded-[10px] shadow-[0_4px_12px_0_#00000017]"
            style={{ backgroundColor: styles.background }}
        >
            <div
                className="absolute left-[15%] top-[calc(26%_-_clamp(20px,7.5cqw,27px))] z-[2] flex h-auto w-[clamp(40px,15%,54px)] shrink-0 aspect-square items-center justify-center rounded-[10px] max-[639px]:top-[calc(24%_-_clamp(20px,7.5cqw,27px))]"
                style={{ backgroundColor: styles.iconBackground, color: styles.iconColor }}
                aria-hidden={typeof icon === "string"}
            >
                {icon}
            </div>
            <div
                className="absolute inset-x-[6%] bottom-[10%] top-[26%] flex min-w-0 flex-col items-start justify-center gap-0 rounded-[18px] border border-solid bg-white px-[clamp(12px,6%,22px)] pb-3 pt-4 max-[639px]:inset-x-[5%] max-[639px]:bottom-[8%] max-[639px]:top-[24%] max-[639px]:items-center max-[639px]:px-3 max-[639px]:text-center"
                style={{ borderColor: styles.iconBackground }}
            >
                <h2 className="w-full min-w-0 max-w-full break-words font-inter text-[16px] font-normal leading-5 text-rainmaker">{title}</h2>
                <p className="min-w-0 max-w-full break-words font-lato text-[24px] font-medium leading-6 text-black">{value}</p>
                <p className="w-full min-w-0 max-w-full break-words font-inter text-[11px] font-normal leading-[14px] text-rainmaker">{description}</p>
            </div>
        </article>
    );
};

export default StatCard;
