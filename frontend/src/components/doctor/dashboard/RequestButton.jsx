const RequestButton = (props) => {

  //---------------------Return UI----------------//

  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={props.disabled}
      className={
        "inline-flex cursor-pointer items-center gap-1.5 rounded-none font-normal font-lato text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apocyan disabled:cursor-not-allowed disabled:opacity-60 " +
        props.className
      }
    >

      {/*---------------------Button Icon----------------*/}

      {/* Display the icon passed from AppointmentRequestCard.jsx. */}
      <img
        src={props.icon}
        alt=""
        className="h-[16px] w-[16px] shrink-0 object-contain"
      />


      {/*---------------------Button Label----------------*/}

      {/* Display the button text, such as ACCEPT or REJECT. */}
      <span className="whitespace-nowrap">
        {props.label}
      </span>

    </button>
  );
};

export default RequestButton;
