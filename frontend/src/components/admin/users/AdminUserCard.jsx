import plusIcon from "../../../assets/icons/admin/plus_green.svg";
import eyeIcon from "../../../assets/icons/admin/eye.svg";

const AdminUserCard = ({ user, onAdd, onView }) => {
    // Rows shown inside the card
    const details = [
        { label: "Email", value: user?.email },
        { label: "Role", value: user?.role },
        { label: "Status", value: user?.status },
        { label: "Last Active", value: user?.lastActive },
    ];

    return (
        <li className="flex w-full flex-col gap-3 rounded-xl bg-white p-4">
            {/* ----------------------------------------------- Name and actions ----------------------------------------------- */}
            <div className="flex w-full items-center justify-between gap-3">
                <p className="font-poppins text-sm font-medium text-liberty-blue">{user?.name}</p>

                <div className="flex items-center gap-3">
                    <button type="button" aria-label="Add" onClick={() => onAdd?.(user)} className="cursor-pointer hover:opacity-70">
                        <img src={plusIcon} alt="" className="size-5" />
                    </button>
                    <button type="button" aria-label="View" onClick={() => onView?.(user)} className="cursor-pointer hover:opacity-70">
                        <img src={eyeIcon} alt="" className="size-5" />
                    </button>
                </div>
            </div>

            {/* ----------------------------------------------- Details ----------------------------------------------- */}
            {details?.map((item) => (
                <div key={item?.label} className="flex w-full items-center justify-between gap-3">
                    <span className="font-poppins text-sm font-medium text-liberty-blue">{item?.label}</span>
                    <span className="break-words text-right font-lato text-sm text-textGrey">{item?.value}</span>
                </div>
            ))}
        </li>
    );
};

export default AdminUserCard;