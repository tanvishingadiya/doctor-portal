// -------------------------------------------------------- All imports ----------------------------------------------------//
import { Link } from "react-router-dom";
import rejectIcon from "../../../assets/icons/admin/provider_reject.svg";
import eyeIcon from "../../../assets/icons/doctor/iconoir_eye.svg";
import { adminUserColumns } from "../../../data/admin/AdminUsersData";

const AdminUsersTable = ({ users, onDeactivate }) => {
    return (
        // Scroll box: on small screens the table scrolls sideways (scrollbar hidden like in Figma)
        <div className="w-full overflow-x-auto rounded-[13px] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden 1024:pl-[1.65%]">
            <div className="min-w-[900px]">
                <table className="w-full table-fixed">
                    {/* ----------------------------------------------- Head ----------------------------------------------- */}
                    <thead>
                        <tr className="border-b border-child-of-light">
                            {adminUserColumns?.map((column) => (
                                <th
                                    key={column?.label}
                                    className={`${column?.width} p-3 text-left font-poppins text-sm font-medium text-liberty-blue 1024:p-6 1024:text-lg`}
                                >
                                    {column?.label}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    {/* ----------------------------------------------- Body ----------------------------------------------- */}
                    <tbody>
                        {users?.map((user) => (
                            <tr key={user?.id} className="border-b border-child-of-light">
                                <td className="p-3 font-lato text-sm text-dim-grey 1024:p-6 1024:text-[16px]">{user?.name}</td>
                                <td className="break-words p-3 font-lato text-sm text-dim-grey 1024:p-6 1024:text-[16px]">{user?.email}</td>
                                <td className="p-3 font-lato text-sm text-dim-grey 1024:p-6 1024:text-[16px]">{user?.role}</td>
                                <td className="p-3 font-lato text-sm text-dim-grey 1024:p-6 1024:text-[16px]">{user?.status}</td>
                                <td className="p-3 font-lato text-sm text-dim-grey 1024:p-6 1024:text-[16px]">{user?.lastActive}</td>

                                {/* ----------------------------------------------- Actions ----------------------------------------------- */}
                                <td className="p-3 1024:p-6">
                                    <div className="flex w-full items-center gap-3">
                                        {/* Reject icon: opens deactivate modal */}
                                        <button
                                            type="button"
                                            aria-label="Deactivate"
                                            onClick={() => onDeactivate?.(user)}
                                            className="cursor-pointer hover:opacity-70"
                                        >
                                            <img src={rejectIcon} alt="Deactivate" className="size-5 1024:size-6" />
                                        </button>

                                        {/* Eye icon: opens the details page of this user */}
                                        <Link to={`/admin/users/${user?.id}`} aria-label="View" className="cursor-pointer hover:opacity-70">
                                            <img src={eyeIcon} alt="View" className="size-5 1024:size-6" />
                                        </Link>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminUsersTable;