
// -------------------------------------------------------- All Imports -------------------------------------------------------- //
import { useNavigate } from "react-router-dom";

import HelpOptionCard from "../../../components/patient/help/HelpOptionCard";
import faqsIcon from "../../../assets/icons/patient/faqs_icon.svg";
import raiseTicketIcon from "../../../assets/icons/patient/raiseaticket_icon.svg";
import chatSupportIcon from "../../../assets/icons/patient/chatsupport_icon.svg";
import contactUsIcon from "../../../assets/icons/patient/contactus_icon.svg";
import leftArrowhead from "../../../assets/icons/patient/left_arrowhead.svg";
import purpleArrow from "../../../assets/icons/patient/purplearrow.svg";
import orangeArrow from "../../../assets/icons/patient/orangearrow.svg";
import greenArrow from "../../../assets/icons/patient/greenarrow.svg";

// -------------------------------------------------------- Help Component -------------------------------------------------------- //
const Help = () => {
  // Initialize navigation for the selected help option.
  const navigate = useNavigate();

  return (
    <main className="w-full min-w-0 bg-white px-[14px] py-[20px] lg:px-[20px] lg:py-[30px]">

      {/* -------------------------------------------------------- Help Section -------------------------------------------------------- */}
      {/* Main container for patient help and support options. */}
      <section
        aria-label="Help and Support"
        className="mx-auto w-full min-w-0 rounded-[16px] bg-cloud-break-3 p-[10px] sm:py-[20px]"
      >
        {/* Render available help options using reusable cards. */}
        <div className="flex w-full min-w-0 flex-col gap-[12px] sm:gap-[20px] rounded-[16px] bg-white p-[10px] sm:p-[20px]">
          {[
            {
              id: "faqs",
              title: "FAQs",
              description: "Find answers to common questions",
              icon: faqsIcon,
              arrowIcon: leftArrowhead,
              iconSize: "h-[40px]",
              arrowSize: "h-[22px]",
              backgroundColor: "var(--color-ice-blue)",
              accentColor: "var(--color-azure-blue)",
            },
            {
              id: "raise-ticket",
              title: "Raise a Ticket",
              description: "Submit a request for support",
              icon: raiseTicketIcon,
              arrowIcon: purpleArrow,
              iconSize: "h-[40px]",
              arrowSize: "h-[40px]",
              backgroundColor: "var(--color-lavender-cloud)",
              accentColor: "var(--color-orchid-purple)",
            },
            {
              id: "chat-support",
              title: "Chat Support",
              description: "Chat with our support team",
              icon: chatSupportIcon,
              arrowIcon: orangeArrow,
              iconSize: "h-[40px]",
              arrowSize: "h-[40px]",
              backgroundColor: "var(--color-peach-ivory)",
              accentColor: "var(--color-tangerine-orange)",
            },
            {
              id: "contact-us",
              title: "Contact Us",
              description: "Reach us via email or phone",
              icon: contactUsIcon,
              arrowIcon: greenArrow,
              iconSize: "h-[40px]",
              arrowSize: "h-[40px]",
              backgroundColor: "var(--color-mint-frost)",
              accentColor: "var(--color-island-green)",
            },
          ].map((option) => (
            <HelpOptionCard
              key={option.id}
              option={option}
              onClick={() => navigate(`/patient/help/${option.id}`)}
            />
          ))}
        </div>
      </section>
    </main>
  );
};
export default Help;
