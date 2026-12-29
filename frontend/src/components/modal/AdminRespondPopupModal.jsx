// -------------------------------------------------------- All imports ----------------------------------------------------//
import Button from "../common/Button.jsx";
import crossIcon from "../../assets/icons/admin/side_cross_icon.svg";

const AdminRespondPopup = ({ onClose }) => {
  return (
    // click outside popup to close
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center"
    >
      {/* popup card */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[92%] md:w-[60%] lg:w-[41%] bg-white rounded-[12px] p-[5%] lg:p-[2.1%] flex flex-col gap-8 font-poppins"
      >
        {/* ----------------------------------------------- Title & Close Icon ----------------------------------------------- */}
        <div>
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-lato font-bold text-2xl sm:text-[32px] text-black">
              Respond
            </h2>

            {/* close button */}
            <button onClick={onClose} className="w-6 h-6 shrink-0 cursor-pointer">
              <img src={crossIcon} alt="Close" className="w-full" />
            </button>
          </div>

          <p className="mt-4 font-lato italic sm:text-[18px] text-cool-gray">
            Respond to the support Ticket
          </p>
        </div>

        {/* ----------------------------------------------- Response Box ----------------------------------------------- */}
        <textarea
          rows={4}
          placeholder="Respond to the support Ticket"
          className="w-full resize-none bg-white border border-overcast-concrete rounded-[12px] py-3 px-5 sm:px-6 font-lato sm:text-[18px] text-black placeholder:italic placeholder:text-cool-gray outline-none"
        />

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
            Respond
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AdminRespondPopup;