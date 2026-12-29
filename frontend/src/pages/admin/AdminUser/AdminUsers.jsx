// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useState } from "react";
import AddButton from "../../../components/admin/AddButton";
import AdminUsersTable from "../../../components/admin/users/AdminUsersTable";
import AdminUsersEmpty from "../../../components/admin/users/AdminUsersEmpty";
import AddAdminUserModal from "../../../components/modal/admin/AddAdminUserModal";
import DeactivateAdminModal from "../../../components/modal/admin/DeactivateAdminModal";
import { adminUsers } from "../../../data/admin/AdminUsersData";

const AdminUsers = () => {
    // -------------------------------------------------------- All States ----------------------------------------------------//
    const [showAddModal, setShowAddModal] = useState(false);
    const [userToDeactivate, setUserToDeactivate] = useState(null);

    // False when there is no admin yet: the empty state is shown instead of the list
    const hasUsers = adminUsers?.length > 0;

    return (
        <section
            className={`flex w-full flex-col gap-5 rounded-2xl bg-himalayan-white p-4 768:p-6 1024:gap-8.75 1024:px-[3.2%] 1024:py-8.75 ${hasUsers ? "" : "min-h-[65vh] 1024:aspect-[1487/1195] 1024:min-h-0"
                }`}
        >
            {/* ----------------------------------------------- Add User Button ----------------------------------------------- */}

            <div className="flex w-full justify-end">
                <AddButton label="Add User" onClick={() => setShowAddModal(true)} />
            </div>

            {hasUsers ? (
                /* ----------------------------------------------- Table (scrolls sideways on small screens) ----------------------------------------------- */
                <div className="w-full rounded-[13px] bg-white">
                    <AdminUsersTable
                        users={adminUsers}
                        onDeactivate={(user) => setUserToDeactivate(user)}
                    />
                </div>
            ) : (
                /* ----------------------------------------------- Empty state ----------------------------------------------- */
                <AdminUsersEmpty />
            )}

            {/* ----------------------------------------------- Add Admin User Modal ----------------------------------------------- */}
            {showAddModal && (
                <AddAdminUserModal
                    onClose={() => setShowAddModal(false)}
                    onSubmit={() => {
                        setShowAddModal(false);
                    }}
                />
            )}

            {/* ----------------------------------------------- Deactivate Admin Modal ----------------------------------------------- */}
            {userToDeactivate && (
                <DeactivateAdminModal
                    onClose={() => setUserToDeactivate(null)}
                    onConfirm={() => {
                        setUserToDeactivate(null);
                    }}
                />
            )}
        </section>
    );
};

export default AdminUsers;