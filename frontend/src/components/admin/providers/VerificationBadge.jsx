

// status -> "Approved", "Pending", "Suspended", "Rejected". Padding 4px 8px, radius 4px, white 16px text
const VerificationBadge = ({ status, verificationColors }) => (
    <span
        className={`inline-block whitespace-nowrap rounded-[4px] px-2 py-1 font-poppins text-[16px] text-white ${verificationColors?.[status] ?? "bg-cool-gray"}`}
    >
        {status}
    </span>
);

export default VerificationBadge;
