// -------------------------------------------------------- All imports ----------------------------------------------------//
import { filterTabs } from "../../data/admin/AdminSupportTicketsData.js";
import Button from "../common/Button.jsx";
import crossIcon from "../../assets/icons/admin/side_cross_icon.svg";

// all tabs except "All" are the statuses
const statuses = filterTabs.filter((tab) => tab !== "All");

const AdminUpdateStatusPopup = ({ onClose }) => {
  return (
    // click outside popup to close
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center"
    >
      {/* popup card */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[92%] md:w-[60%] lg:w-[36%] bg-white rounded-[12px] p-[5%] lg:p-[2.1%] flex flex-col gap-8 font-poppins"
      >
        {/* ----------------------------------------------- Title & Close Icon ----------------------------------------------- */}
        <div>
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-lato font-bold text-2xl sm:text-[32px] text-black">
              Update Status
            </h2>

            {/* close button */}
            <button onClick={onClose} className="w-6 h-6 shrink-0 cursor-pointer">
              <img src={crossIcon} alt="Close" className="w-full" />
            </button>
          </div>

          <p className="mt-4 font-lato italic sm:text-[18px] text-cool-gray">
            Select Status:
          </p>
        </div>

        {/* ----------------------------------------------- Status Options ----------------------------------------------- */}
        <div className="flex flex-col gap-3.5">
          {statuses.map((status) => (
            <label
              key={status}
              className="flex items-center gap-3 font-lato text-base text-black cursor-pointer"
            >
              <input
                type="radio"
                name="status"
                defaultChecked={status === "Open"}
                className="w-4 h-4 accent-biloxi-blue cursor-pointer"
              />
              {status}
            </label>
          ))}
        </div>

        {/* ----------------------------------------------- Action Buttons ----------------------------------------------- */}
        <div className="flex justify-end gap-4">
          <button
            onClick={onClose}
            className="py-2.5 px-5 bg-white border border-blueberry-whip rounded-[10px] font-medium sm:text-[20px] text-charcoal-gray cursor-pointer"
          >
            Cancel
          </button>

          <Button
            size="unstyled"
            onClick={onClose}
            className="py-2.5 px-5 rounded-[10px] sm:text-[20px] cursor-pointer"
          >
            Update
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AdminUpdateStatusPopup;