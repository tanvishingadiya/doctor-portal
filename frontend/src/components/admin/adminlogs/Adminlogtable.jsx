// -------------------------------------------------------- All imports ----------------------------------------------------//
import { logs } from "../../../data/admin/AdminLogsData.js";
import eyeIcon from "../../../assets/icons/admin/eye_bros.svg";

// -------------------------------------------------------- Table Columns Config -------------------------------------------//
const columns = [
    { title: "Action Performed", key: "action" },
    { title: "Category", key: "category" },
    { title: "Admin User", key: "user" },
    { title: "Timestamp", key: "timestamp" },
    { title: "IP Address", key: "ip" },
];

const AdminLogTable = ({ onView }) => {
    return (
        <div className="bg-white rounded-[14px] px-3.5 py-2.5 overflow-x-auto">
            <table className="w-full border-collapse">
                {/* ----------------------------------------------- Table Header ----------------------------------------------- */}
                <thead>
                    <tr className="border-b border-child-of-light font-poppins font-medium text-[18px] text-liberty-blue text-left">
                        {columns.map((column) => (
                            <th key={column.key} className="px-6 py-[18px] font-medium whitespace-nowrap">
                                {column.title}
                            </th>
                        ))}
                        <th className="px-6 py-[18px] font-medium text-center whitespace-nowrap">
                            Actions
                        </th>
                    </tr>
                </thead>

                {/* ----------------------------------------------- Table Rows ----------------------------------------------- */}
                <tbody>
                    {logs.map((log) => (
                        <tr
                            key={log.id}
                            className="border-b border-child-of-light font-lato text-base text-dim-grey"
                        >
                            {columns.map((column) => (
                                <td key={column.key} className="px-6 py-[22px] whitespace-nowrap">
                                    {log[column.key]}
                                </td>
                            ))}

                            {/* view details button */}
                            <td className="px-6 py-[22px] text-center">
                                <button
                                    onClick={() => onView(log)}
                                    className="w-8 cursor-pointer"
                                >
                                    <img src={eyeIcon} alt="View" className="w-full" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default AdminLogTable;