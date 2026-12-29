// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import adminComplianceData from "../../../data/admin/AdminComplianceData";

// --------------------------------------------------------- License Verification Summary --------------------------------------------------------- //
const LicenseVerification = () => {
    // Read the four license status totals used in the summary cards.
    const { expiringSoon, verified, expired, pending } =
        adminComplianceData.licenseVerification;

    const statuses = [
        {
            label: "Expiring Soon",
            count: expiringSoon,
            color: "border-orange-outburst",
            badge: "bg-orange-outburst",
        },
        {
            label: "Verified",
            count: verified,
            color: "border-poetic-green",
            badge: "bg-poetic-green",
        },
        {
            label: "Expired",
            count: expired,
            color: "border-haemoglobin-red",
            badge: "bg-haemoglobin-red",
        },
        {
            label: "Pending",
            count: pending,
            color: "border-cornflower-blue",
            badge: "bg-cornflower-blue",
        },
    ];

    return (
        // Render one count card for each provider license status.
        <div className="grid w-full min-w-0 shrink-0 grid-cols-1 gap-4 640:grid-cols-2 640:gap-5 1024:gap-[35px]">
            {statuses.map(({ label, count, color, badge }) => (
                <article
                    key={label}
                    className={`flex min-h-[129px] min-w-0 flex-col rounded-[22px] border-2 border-l-[10px] ${color} bg-white px-3 py-3 640:pl-6 640:pr-4 640:pt-4 640:pb-4 1024:pl-[39px] 1024:pr-[17px] 1024:pt-[17px] 1024:pb-[17px]`}
                >
                    <div className="flex h-12 items-center justify-between gap-2 640:h-16">
                        <p className="font-poppins text-[32px] font-medium leading-10 text-black 640:text-[43px] 640:leading-[64px]">
                            {count}
                        </p>
                        <span className={`inline-flex h-[31px] w-fit max-w-full min-w-0 items-center justify-center overflow-hidden whitespace-nowrap text-ellipsis rounded-full ${badge} px-3 font-poppins text-[15px] font-normal leading-none text-white`}>
                            {label}
                        </span>
                    </div>
                    <p className="font-poppins text-[16px] font-medium leading-6 text-black 640:text-[20px] 640:leading-[30px]">
                        Providers
                    </p>
                </article>
            ))}
        </div>
    );
};

export default LicenseVerification;