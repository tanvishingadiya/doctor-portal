import addPrescriptionIcon from "../../../assets/icons/doctor/addprescription.svg";
import waitingRoomIcon from "../../../assets/icons/doctor/waitingroom.svg";
import sendMessageIcon from "../../../assets/icons/doctor/sendmessage.svg";
import QuickActionCard from "./QuickActionCard";

//---------------------Quick Action Configuration----------------//

const quickActions = [
  {
    id: 1,
    title: "Add Prescription",
    description: "Create new prescription",
    icon: addPrescriptionIcon,
    path: "/doctor/prescriptions",
    background: "bg-azure-mist",
  },
  {
    id: 2,
    title: "Waiting Room",
    description: "View waiting patients",
    icon: waitingRoomIcon,
    path: "/doctor/virtuallobby",
    background: "bg-water-dew",
  },
  {
    id: 3,
    title: "Send Message",
    description: "Chat with patient",
    icon: sendMessageIcon,
    path: "/doctor/messages",
    background: "bg-cloud-break-3",
  },
];


const QuickActions = () => {

  //---------------------Return UI----------------//

  return (
    <div className="rounded-2xl bg-himalayan-white px-[10px] py-5">

      {/*---------------------Heading----------------*/}

      <h2 className="mb-5 font-poppins text-2xl font-medium leading-9 text-black">
        Quick Actions
      </h2>


      {/*---------------------Quick Action Cards----------------*/}

      {/* Display one card for each action in dummy data. */}
      <div className="mx-auto grid w-full max-w-[729px] grid-cols-1 gap-3 768:grid-cols-3 768:gap-[10px]">

        {quickActions.map((action) => (
          <QuickActionCard
            key={action.id}
            action={action}
          />
        ))}

      </div>

    </div>
  );
};

export default QuickActions;
