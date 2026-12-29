
const getStatusStyle = (status) => {
  switch (status) {
    case "Pending Review":
      return "bg-beeswax-xona text-statusInProgress";

    case "Needs Info":
      return "bg-lavender-pink text-gloomy-purple";

    case "Rejected":
      return "bg-placebo-red text-red-arremer";

    case "Confirmed":
    case "Completed":
      return "bg-toxic-latte text-welsh-green";

    default:
      return "bg-appointment-past-bg text-appointment-past";
  }
};

export default getStatusStyle;
