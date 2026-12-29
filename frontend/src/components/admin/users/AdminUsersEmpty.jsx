import emptyStateIcon from "../../../assets/icons/admin/Empty_stateIcon.svg";

const AdminUsersEmpty = () => {
    return (
        <div className="flex w-[100%] flex-1 flex-col items-center justify-center gap-[24px] py-[40px] 768:gap-[32px] 1024:gap-[40px] 1024:py-[0px]">
            {/* ----------------------------------------------- Illustration Icon ----------------------------------------------- */}
            <img
                src={emptyStateIcon}
                alt="No admin users"
                className="aspect-[349/261] w-[70%] object-contain 640:w-[50%] 768:w-[38%] 1024:w-[26%]"
            />

            {/* ----------------------------------------------- Message ----------------------------------------------- */}
            <p className="text-center font-poppins text-[clamp(16px,2%,20px)] font-medium text-textSubtle">
                No Admin Yet.
                <br />
                Create An Admin Now.
            </p>
        </div>
    );
};

export default AdminUsersEmpty;