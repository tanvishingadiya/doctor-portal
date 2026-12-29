// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useState } from "react";
import { useParams } from "react-router-dom";
import Breadcrumb from "../../../components/admin/common/Breadcrumb";
import AdminButton from "../../../components/admin/common/AdminButton";
import { SectionHeading, InfoList } from "../../../components/admin/common/DetailSection";
import PermissionRow from "../../../components/admin/users/PermissionRow";
import DeactivateAdminModal from "../../../components/modal/admin/DeactivateAdminModal";
import avatar from "../../../assets/icons/admin/profile_pic.svg";
import { adminUserDefaultAccess, adminUserPermissions, getAdminUserDetails } from "../../../data/admin/AdminUsersData";

const AdminUserView = () => {
    // -------------------------------------------------------- All States ----------------------------------------------------//

    // Admin id from the url: /admin/users/:id
    const { id } = useParams();
    const admin = getAdminUserDetails(id);

    // Yes / No value of every permission row
    const [access, setAccess] = useState(adminUserDefaultAccess);

    // Shown on the button: Active admins can be deactivated, others cannot
    const [status, setStatus] = useState(admin?.status);
    const isActive = status === "Active";

    // Whether the deactivate popup is open
    const [showDeactivate, setShowDeactivate] = useState(false);

    // -------------------------------------------------------- Derived values ----------------------------------------------------//

    const accessibleCount = adminUserPermissions?.filter((item) => access?.[item?.key])?.length;
    const restrictedCount = adminUserPermissions?.length - accessibleCount;

    // -------------------------------------------------------- Handler Functions ----------------------------------------------------//

    // Radio of a permission row
    const handleAccessChange = (key, value) => setAccess((previous) => ({ ...previous, [key]: value }));

    // Deactivate / Activate button: Active admins get the confirmation popup, Inactive ones are activated directly
    const handleToggleStatus = () => (isActive ? setShowDeactivate(true) : setStatus("Active"));

    // Deactivate button inside the popup
    const handleConfirmDeactivate = () => {
        setStatus("Inactive");
        setShowDeactivate(false);
    };

    // Cancel button of the popup
    const handleCloseDeactivate = () => setShowDeactivate(false);

    return (
        <div className="w-full">
            {/* ----------------------------------------------- Breadcrumb ----------------------------------------------- */}
            <Breadcrumb items={[{ label: "Admin Users", to: "/admin/users" }, { label: "Admin User View" }]} />

            {/* ----------------------------------------------- Details card ----------------------------------------------- */}
            <section className="mt-6 flex w-full flex-col items-center gap-3.5 rounded-2xl bg-himalayan-white px-[4%] py-6 768:mt-[30px] 768:py-9 1024:px-[2.8%]">
                {/* Avatar + role + name */}
                <div className="flex w-full items-center gap-[5%] 768:gap-[3.7%]">
                    <img src={avatar} alt="" className="aspect-square w-[22%] rounded-full object-cover 640:w-[14%] 768:w-[10%] 1024:w-[6.7%]" />

                    <div className="flex min-w-0 flex-col gap-2">
                        <p className="break-words font-lato text-lg text-black 768:text-2xl">{admin?.role}</p>
                        <p className="break-words font-lato text-sm text-brainstem-grey 768:text-lg">{admin?.name}</p>
                    </div>
                </div>

                {/* Admin Details */}
                <SectionHeading>Admin Details</SectionHeading>
                <InfoList
                    labelWidth={200}
                    rows={[
                        { label: "Full Name:", value: admin?.name },
                        { label: "Email Address:", value: admin?.email },
                        { label: "Role:", value: admin?.role },
                        { label: "Status", value: status },
                        { label: "Last Active:", value: admin?.lastActive },
                    ]}
                />

                {/* Permissions */}
                <SectionHeading>Permissions</SectionHeading>
                <div className="flex w-full flex-col">
                    {adminUserPermissions?.map((item) => (
                        <PermissionRow
                            key={item?.key}
                            name={item?.key}
                            label={item?.label}
                            allowed={access?.[item?.key]}
                            onChange={(value) => handleAccessChange(item?.key, value)}
                        />
                    ))}
                </div>

                {/* Access Summary */}
                <SectionHeading>Access Summary</SectionHeading>
                <InfoList
                    labelWidth={200}
                    rows={[
                        { label: "Modules Accessible:", value: accessibleCount },
                        { label: "Modules Restricted:", value: restrictedCount },
                    ]}
                />

                <hr className="w-full border-t border-crater-crawler" />

                {/* Deactivate button */}
                <AdminButton
                    type="button"
                    variant="primary"
                    font="lato"
                    onClick={handleToggleStatus}
                    className="h-auto! w-[70%] py-3.5 640:w-[40%] 768:w-[30%] 1024:w-[15%]"
                >
                    {isActive ? "Deactivate Admin" : "Activate Admin"}
                </AdminButton>
            </section>

            {/* ----------------------------------------------- Deactivate popup ----------------------------------------------- */}
            {showDeactivate && <DeactivateAdminModal onClose={handleCloseDeactivate} onConfirm={handleConfirmDeactivate} />}
        </div>
    );
};

export default AdminUserView;