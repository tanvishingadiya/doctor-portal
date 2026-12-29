//---------------------Imports----------------//

import tutorialsIcon from "../../../assets/icons/doctor/tutorials_icon.svg";
import tutorialsDecoration from "../../../assets/icons/doctor/tutorials_decoration.svg";
import helpCenterIcon from "../../../assets/icons/doctor/help_center_icon.svg";
import helpCenterDecoration from "../../../assets/icons/doctor/help_center_decoration.svg";
import newTicketIcon from "../../../assets/icons/doctor/new_ticket_icon.svg";
import newTicketDecoration from "../../../assets/icons/doctor/new_ticket_decoration.svg";
import liveChatIcon from "../../../assets/icons/doctor/live_chat_icon.svg";
import liveChatDecoration from "../../../assets/icons/doctor/live_chat_decoration.svg";
import SupportQuickCard from "./SupportQuickCard";

//---------------------Support Quick Cards----------------//

// Display all four support cards.
const SupportQuickCards = (props) => {
  return (
    <div className="640:mb-0 grid grid-cols-1 gap-3 min-[600px]:grid-cols-2 min-[600px]:gap-4 min-[1200px]:grid-cols-4 min-[1200px]:gap-6 1536:gap-[42px]">

      {/* Display the fixed support shortcuts. */}
      <SupportQuickCard
        card={{
          title: "Tutorials",
          description: "Watch Video Walkthroughs",
          icon: tutorialsIcon,
          decoration: tutorialsDecoration,
          variant: "tutorials",
          backgroundClass: "bg-bridal-heath",
          iconBackgroundClass: "bg-powdered-peach",
        }}
      />

      <SupportQuickCard
        card={{
          title: "Help Center",
          description: "Browse articles and FAQs",
          icon: helpCenterIcon,
          decoration: helpCenterDecoration,
          variant: "help-center",
          backgroundClass: "bg-azure-mist",
          iconBackgroundClass: "bg-honeydew-green",
        }}
      />

      <SupportQuickCard
        card={{
          title: "New Ticket",
          description: "Submit a support request",
          icon: newTicketIcon,
          decoration: newTicketDecoration,
          variant: "new-ticket",
          backgroundClass: "bg-cloud-break-3",
          iconBackgroundClass: "bg-blue-chalk",
        }}
        onNewTicket={props.onNewTicket}
      />

      <SupportQuickCard
        card={{
          title: "Live Chat",
          description: "Chat with our Support Team",
          icon: liveChatIcon,
          decoration: liveChatDecoration,
          variant: "live-chat",
          backgroundClass: "bg-ghost-blue",
          iconBackgroundClass: "bg-hoarfrost",
        }}
        onLiveChat={props.onLiveChat}
      />
    </div>
  );
};

export default SupportQuickCards;
