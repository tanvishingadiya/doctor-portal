import { Link } from "react-router-dom";

// items: [{ label, to? }] - the last item is the current page.
const Breadcrumb = ({ items }) => {
    return (
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-px font-poppins font-medium text-black">
            {items.map((item, i) => {
                const last = i === items.length - 1;
                return (
                    <span key={item.label} className="flex items-center gap-px">
                        {last || !item.to ? (
                            <span className="text-[16px] sm:text-[20px]">{item.label}</span>
                        ) : (
                            <Link to={item.to} className="cursor-pointer text-[16px] hover:underline sm:text-[20px]">
                                {item.label}
                            </Link>
                        )}
                        {!last && <span className="text-[20px] sm:text-[24px]">&gt;</span>}
                    </span>
                );
            })}
        </nav>
    );
}

export default Breadcrumb
