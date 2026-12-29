import { Link } from "react-router-dom";


const PanelCard = ({ title, titleTo, action, className = "", children }) => {
    const hasHeader = title || action;

    return (
        <section className={`w-full rounded-[16px] bg-himalayan-white p-4 640:p-6 ${className}`}>
            {hasHeader && (
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    {title && (
                        <h2 className="m-0 font-poppins text-lg font-medium text-black">
                            {titleTo ? (
                                <Link to={titleTo} className="cursor-pointer transition-colors hover:text-biloxi-blue hover:underline">
                                    {title}
                                </Link>
                            ) : (
                                title
                            )}
                        </h2>
                    )}
                    {action}
                </div>
            )}
            {children}
        </section>
    );
};

export default PanelCard;
