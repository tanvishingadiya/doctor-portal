// -------------------------------------------------------- All imports ----------------------------------------------------//
import arrowLeftIcon from "../../assets/icons/support/arrow_left_icon.svg";

const SupportCard = ({ ticket, onBack }) => {
  return (
    <div className="w-full flex flex-col gap-5 font-poppins">

      {/* ----------------------------------------------- Back Button ----------------------------------------------- */}
      <div className="w-full flex items-center justify-end">
        {/* Triggers parent navigation to return to the tickets list */}
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 font-lato text-base sm:text-lg text-azul cursor-pointer bg-transparent"
        >
          <img src={arrowLeftIcon} alt="Back" className="w-5 h-5 sm:w-6 sm:h-6 object-contain" />
          <p>Back</p>
        </button>
      </div>

      {/* ----------------------------------------------- Ticket Summary Card ----------------------------------------------- */}
      <div className="w-full max-w-[752px] bg-venerable-white rounded-2xl border-r-[6px] border-woven-cashmere py-8 px-6 flex flex-col gap-2.5">

        {/* Displays unique ticket identifier */}
        <div className="font-lato font-medium text-xl sm:text-2xl text-blackberry-black">
          Ticket ID : {ticket.id}
        </div>

        {/* Shows ticket creator name and role */}
        <div className="font-lato font-medium text-[24px] text-blackberry-black">
          User : <span className="font-normal">{ticket.user} ({ticket.role})</span>
        </div>

        {/* Highlights current ticket status */}
        <div className={`font-lato font-semibold text-lg sm:text-xl text-${ticket.statusDotColor}`}>
          Status : {ticket.status}
        </div>

        {/* Displays issue category */}
        <div className="font-lato font-normal text-[22px] text-shadow-gargoyle">
          Category : {ticket.category}
        </div>

        {/* Wraps created and last updated timestamps side by side */}
        <div className="w-full flex flex-wrap items-center gap-4 sm:gap-6 font-lato text-[24px] text-shadow-gargoyle">
          <div>Created Date : {ticket.createdDate}</div>
          <div>Last Updated : {ticket.lastUpdated}</div>
        </div>

      </div>
    </div>
  );
};

export default SupportCard;