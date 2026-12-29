import { useQuery } from "@tanstack/react-query";
import { listDoctorSupportTickets } from "../../../services/doctor/supportApi";

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
};

const PreviousSupportRequests = ({ onOpenChat }) => {
  const ticketsQuery = useQuery({
    queryKey: ["doctor", "support-tickets"],
    queryFn: listDoctorSupportTickets,
  });
  const tickets = ticketsQuery.data || [];

  return (
    <section className="rounded-xl bg-himalayan-white px-4 py-5 640:px-6 640:py-6 min-[900px]:px-[3.2%] min-[900px]:py-[34px]">
      <h2 className="mb-[22px] font-poppins !text-[20px] font-medium !leading-[30px] text-black 640:mb-[34px]">Previous Support Requests</h2>
      {ticketsQuery.isLoading ? <p role="status">Loading support requests…</p> : ticketsQuery.isError ? (
        <p role="alert">Could not load support requests. <button type="button" onClick={() => ticketsQuery.refetch()} className="text-biloxi-blue underline">Retry</button></p>
      ) : tickets.length === 0 ? <p className="bg-white px-5 py-8 text-center text-dove-grey">No support requests yet.</p> : (
        <div className="overflow-x-auto bg-white pb-8">
          <table className="w-max min-w-full table-fixed border-collapse whitespace-nowrap text-left font-lato">
            <colgroup><col className="w-[13%]" /><col className="w-[24%]" /><col className="w-[27%]" /><col className="w-[18%]" /><col className="w-[18%]" /></colgroup>
            <thead className="border-b border-child-of-light font-poppins text-[18px] font-medium leading-[27px] text-liberty-blue"><tr><th className="px-[38px] py-5 font-medium">Ticket Id</th><th className="px-[38px] py-5 font-medium">Subject</th><th className="px-[38px] py-5 font-medium">Category</th><th className="px-[38px] py-5 font-medium">Status</th><th className="px-[38px] py-5 font-medium">Created Date</th><th className="px-[38px] py-5 font-medium">Last Updated</th><th className="px-5 py-5 font-medium">Chat</th></tr></thead>
            <tbody>{tickets.map((ticket) => <tr key={ticket.id} className="border-b border-child-of-light text-[16px] leading-[19px] text-ground-truth"><td className="px-[38px] py-[25px]">{ticket.ticketCode || ticket.id}</td><td className="px-[38px] py-[25px]">{ticket.subject}</td><td className="px-[38px] py-[25px]">{ticket.category}</td><td className="px-[38px] py-[25px]">{ticket.status}</td><td className="px-[38px] py-[25px]">{formatDate(ticket.createdDate)}</td><td className="px-[38px] py-[25px]">{formatDate(ticket.lastUpdated)}</td><td className="px-5 py-[25px]"><button type="button" onClick={() => onOpenChat?.(ticket)} className="rounded-lg bg-biloxi-blue px-4 py-2 text-sm text-white">Open chat</button></td></tr>)}</tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default PreviousSupportRequests;
