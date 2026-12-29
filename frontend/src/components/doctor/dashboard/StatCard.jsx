import newRequestsIcon from "../../../assets/icons/doctor/newrequests.svg";
import todaysAppointmentsIcon from "../../../assets/icons/doctor/todaysappointments.svg";
import completedTodayIcon from "../../../assets/icons/doctor/completedtoday.svg";
import totalPatientsIcon from "../../../assets/icons/doctor/totalpatients.svg";


//---------------------Card Styles----------------//

// Set different colors and icons for each dashboard card.
const cardStyles = {
  "New Requests": {
    background: "bg-babys-bottom",
    iconBackground: "bg-very-light-pink",
    titleColor: "text-dark-rose",
    icon: newRequestsIcon,
  },

  "Today's Appointments": {
    background: "bg-ghost-blue",
    iconBackground: "bg-hoarfrost",
    titleColor: "text-hermes",
    icon: todaysAppointmentsIcon,
  },

  "Completed Today": {
    background: "bg-azure-mist",
    iconBackground: "bg-honeydew-green",
    titleColor: "text-luxury-green",
    icon: completedTodayIcon,
  },

  "Total Patients": {
    background: "bg-cloud-break-3",
    iconBackground: "bg-blue-chalk",
    titleColor: "text-eggplant-tint",
    icon: totalPatientsIcon,
  },
};


const StatCard = ({ title, value, extra }) => {

  //---------------------Get Card Style----------------//

  // Get the colors and icon according to the card title.
  const style = cardStyles[title] || cardStyles["New Requests"];


  //---------------------main ui of the card----------------//


  return (
    <div
      className={`flex w-full flex-col items-center justify-center gap-2.5 rounded-[10px] px-[10px] py-5 text-center shadow-dashboard-stat ${style.background}`}
    >

      {/*---------------------Card Icon----------------*/}

      <div
        className={`flex aspect-square w-[28%] max-w-[42px] shrink-0 items-center justify-center rounded-[12px] ${style.iconBackground}`}
      >
        <img
          src={style.icon}
          alt=""
          className="aspect-square w-1/2 object-contain"
        />
      </div>


      {/*---------------------Card Title----------------*/}

      <p
        className={`w-full whitespace-normal text-center font-lato text-sm font-medium leading-[17px] ${style.titleColor}`}
      >
        {title}
      </p>


      {/*---------------------Card Value----------------*/}

      <div className="flex w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sambucus">

        {/* Display the statistic number. */}
        <span className="shrink-0 text-base font-bold leading-[19px]">
          {value}
        </span>

        {/* Show extra information only when provided in dummy data. */}
        {extra && (
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-urgent-badge-background px-2 py-1 font-poppins text-[10px] font-normal leading-[15px] text-overcast-concrete">

            <span className="size-[6px] shrink-0 rounded-full bg-brightest-red" />

            {extra}

          </span>
        )}

      </div>

    </div>
  );
};

export default StatCard;
