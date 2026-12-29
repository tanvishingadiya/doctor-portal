//---------------------Imports----------------//

import SupportQuickCards from "../../../components/doctor/support/SupportQuickCards";
import SupportTicketForm from "../../../components/doctor/support/SupportTicketForm";
import PreviousSupportRequests from "../../../components/doctor/support/PreviousSupportRequests";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import DoctorSupportChat from "../../../components/doctor/support/DoctorSupportChat";
import { listDoctorSupportTickets } from "../../../services/doctor/supportApi";

//---------------------Support Page----------------//

const Support = () => {
  const [activeTicket, setActiveTicket] = useState(null);
  const ticketsQuery = useQuery({ queryKey: ["doctor", "support-tickets"], queryFn: listDoctorSupportTickets });
  function goToTicketForm() {
    document.getElementById("raise-support-ticket")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function openLiveChat() {
    const openTicket = (ticketsQuery.data || []).find((ticket) => !["closed", "resolved"].includes(String(ticket.status).toLowerCase()));
    if (openTicket) setActiveTicket(openTicket.ticketCode || openTicket.id);
    else goToTicketForm();
  }

  return (
    <div className="flex w-full flex-col gap-5 pb-5 text-liberty-blue 640:gap-[31px]">
      <SupportQuickCards onNewTicket={goToTicketForm} onLiveChat={openLiveChat} />
      <SupportTicketForm />
      <PreviousSupportRequests onOpenChat={(ticket) => setActiveTicket(ticket.ticketCode || ticket.id)} />
      <DoctorSupportChat ticketRef={activeTicket} onClose={() => setActiveTicket(null)} />
      <p className="m-0 rounded-[10px] border border-bicycle-yellow bg-glamour-white px-5 py-4 font-poppins text-[16px] font-normal leading-6 text-black 640:px-10 640:py-[22px] min-[900px]:px-[46px] min-[900px]:py-[48px]">
        Support requests are typically handled during business hours.<br />
        For urgent patient-related matters, providers should follow clinical escalation procedures.<br />
        All Provider support requests are routed through the Centralized Support &amp; Ticket Management Module for escalation, SLA monitoring, and compliance tracking.
      </p>
    </div>
  );
};

export default Support;
