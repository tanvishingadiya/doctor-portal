
// -------------------------------------------------------- All imports ----------------------------------------------------//
import { Link } from "react-router-dom";
import ProviderActions from "./ProviderActions";
import ProviderIdentity from "./ProviderIdentity";
import VerificationBadge from "./VerificationBadge";

// ---- Table columns: the headings are fixed, so they stay here and not in the dummy data ----
const providerColumns = [
    { label: "Name", width: "w-[13%]" },
    { label: "Specialty", width: "w-[14.5%]" },
    { label: "License Status", width: "w-[15%]" },
    { label: "Verification Status", width: "w-[15%]" },
    { label: "Country/State", width: "w-[11.5%]" },
    { label: "Active Status", width: "w-[11%]" },
    { label: "Last Active", width: "w-[10%]" },
    { label: "Actions", width: "w-[10%]" },
];

// ---- Badge colours of the verification status (used by VerificationBadge) ----
const verificationColors = {
    Approved: "bg-kelly-green",
    Pending: "bg-haemoglobin-red",
    Rejected: "bg-haemoglobin-red",
    Suspended: "bg-dim-grey",
};

const ProviderTable = ({ providers = [], onApprove, onEdit, onReject }) => {
    return (
        // The white box scrolls sideways, the table inside is wider than the box
        <div className="w-full overflow-x-auto rounded-[13px] bg-white">
            {/* Figma: the table is 2311px wide, so it is wider on small screens and 162% on desktop. Plus the 76px (pr-19) white space on the right */}
            <div className="w-[400%] pr-19 768:w-[350%] 1024:w-[250%] 1920:w-[167.3%]">
                <table className="w-full table-fixed border-collapse">
                    {/* ----------------------------------------------- Table Heading ----------------------------------------------- */}

                    <thead>
                        <tr className="border-b border-child-of-light">
                            {providerColumns?.map((column) => (
                                <th
                                    key={column?.label}
                                    className={`whitespace-nowrap px-6 py-5 text-left font-poppins text-[18px] font-medium text-liberty-blue ${column?.width}`}
                                >
                                    {column?.label}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    {/* ----------------------------------------------- Table Rows ----------------------------------------------- */}

                    <tbody>
                        {providers?.map((provider) => (
                            <tr key={provider?.id} className="border-b border-child-of-light last:border-0">
                                <td className="px-6 py-3">
                                    <Link to={`/admin/providers/${provider?.id}`} className="block w-full transition-opacity hover:opacity-80">
                                        <ProviderIdentity provider={provider} />
                                    </Link>
                                </td>
                                <td className="px-6 py-5 font-lato text-[16px] text-dim-grey">{provider?.specialty}</td>
                                <td
                                    className={`px-6 py-5 font-lato text-[16px] ${provider?.license?.startsWith("Expiring") ? "text-haemoglobin-red" : "text-dim-grey"
                                        }`}
                                >
                                    {provider?.license}
                                </td>
                                <td className="px-6 py-3">
                                    <VerificationBadge
                                        status={provider?.verification}
                                        verificationColors={verificationColors}
                                    />
                                </td>
                                <td className="px-6 py-5 font-lato text-[16px] text-dim-grey">{provider?.country}</td>
                                <td className="px-6 py-5 font-lato text-[16px] text-dim-grey">{provider?.activeStatus}</td>
                                <td className="px-6 py-5 font-lato text-[16px] text-dim-grey">{provider?.lastActive}</td>
                                <td className="px-6 py-3">
                                    <ProviderActions provider={provider} onApprove={onApprove} onEdit={onEdit} onReject={onReject} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ProviderTable;
