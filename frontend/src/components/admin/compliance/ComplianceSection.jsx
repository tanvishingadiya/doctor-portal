import { Link } from "react-router-dom";

// --------------------------------------------------------- Compliance Section Card --------------------------------------------------------- //
const ComplianceSection = ({ title, titleTo, children }) => {
    return (
        <section className="flex min-h-0 w-full min-w-0 flex-col gap-5 rounded-[16px] bg-himalayan-white px-4 py-5 640:gap-7 640:px-6 640:py-7 1024:gap-[35px] 1024:px-[30px] 1024:py-[35px] 1600:h-[483px] 1600:w-[761px]">
            {/* Use a route link for overview cards and a heading for non-linked sections. */}
            {titleTo ? (
                <div className="flex w-full min-w-0 items-center justify-between">
                    <Link
                        to={titleTo}
                        className="w-fit cursor-pointer font-poppins text-[20px] font-medium text-black no-underline"
                    >
                        {title}
                    </Link>

                    <Link
                        to={titleTo}
                        className="cursor-pointer font-poppins text-[14px] font-medium text-black no-underline"
                    >
                        View all
                    </Link>
                </div>
            ) : (
                <h2 className="font-poppins text-[20px] font-medium text-black">
                    {title}
                </h2>
            )}

            {children}
        </section>
    );
};

export default ComplianceSection;