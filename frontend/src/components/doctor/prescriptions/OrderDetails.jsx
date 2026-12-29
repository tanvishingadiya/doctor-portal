import ActionButton from "./ActionButton";


const OrderDetails = ({ order, reportPath }) => {
    const rows = [
        ["Order ID", `#${order.id}`],
        ["Test", order.test],
        ["Lab Partner", order.labPartner],
        ["Priority", order.priority],
        ["Instructions", order.instructions ?? "-"],
        ["Order Date", order.orderDate],
    ];

    return (
        <div className="flex items-start justify-between gap-4">
            <dl className="m-0 flex w-full flex-1 flex-col gap-2.5">
                {rows.map(([label, value]) => (
                    <div key={label} className="flex flex-wrap gap-x-2 font-poppins text-base text-black">
                        <dt>{label} :</dt>
                        <dd className="m-0">{value}</dd>
                    </div>
                ))}
            </dl>

            <ActionButton to={reportPath} className="h-[42px] shrink-0 px-5">
                View Report
            </ActionButton>
        </div>
    );
};

export default OrderDetails;
