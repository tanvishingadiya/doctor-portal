// -------------------------------------------------------- All imports ----------------------------------------------------//
import { Link } from "react-router-dom";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import TicketFilterBar from "../../../components/support/TicketFilterBar.jsx";
import Pagination from "../../../components/support/Pagination.jsx";
import TicketsStatus from "../../../components/support/TicketsStatus.jsx";

import { listSupportTickets } from "../../../services/support/ticketsApi.js";
import writeMessageIcon from "../../../assets/icons/support/writemessage_icon.svg";
import userPlusIcon from "../../../assets/icons/support/userplus_icon.svg";

// -------------------------------------------------------- Table Headers --------------------------------------------------//
// Column headings at top of the support tickets table
const headers = [
  "Ticket ID", "User", "Subject", "Category", "Priority", "Status", "Created Date", "Last Updated", "Action"
];

const SupportTickets = () => {
  const [status, setStatus] = useState("All Status");
  const [category, setCategory] = useState("Category");
  const [role, setRole] = useState("Role");
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);
  const ticketsQuery = useQuery({
    queryKey: ["support", "tickets", { status, category, role, search, date, page }],
    queryFn: () => listSupportTickets({ status, category, role, search: search.trim(), date, page, limit: 10 }),
    refetchInterval: 10000,
  });
  const tickets = ticketsQuery.data?.tickets || [];
  const pagination = ticketsQuery.data?.pagination || { page: 1, total: 0, totalPages: 1 };
  return (
    <div className="w-full min-h-screen bg-white p-4 sm:p-6 lg:p-8 font-poppins overflow-x-hidden">
      <div className="w-full flex flex-col gap-6">

        <div className="w-full bg-venerable-white rounded-[16px] py-[13px] px-[10px] flex flex-col gap-[10px]">

          {/* ----------------------------------------------- Filter Bar ----------------------------------------------- */}
          
          <div className="w-full relative z-40">
            <TicketFilterBar
              selectedStatus={status}
              setSelectedStatus={(value) => { setStatus(value); setPage(1); }}
              selectedCategory={category}
              setSelectedCategory={(value) => { setCategory(value); setPage(1); }}
              selectedRole={role}
              setSelectedRole={(value) => { setRole(value); setPage(1); }}
              showRoleFilter
              searchQuery={search}
              setSearchQuery={(value) => { setSearch(value); setPage(1); }}
              selectedDate={date ? new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).replaceAll(" ", " ") : ""}
              setSelectedDate={(value) => {
                if (!value) { setDate(""); setPage(1); return; }
                const parsed = new Date(value);
                if (!Number.isNaN(parsed.getTime())) {
                  setDate(`${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`);
                  setPage(1);
                }
              }}
            />
          </div>

          {/* ----------------------------------------------- Tickets Table ----------------------------------------------- */}
          {/* Enables horizontal scrolling on smaller viewports while hiding scrollbar */}
          {ticketsQuery.isLoading ? <p role="status" className="bg-white p-8 text-center">Loading support tickets…</p> : ticketsQuery.isError ? <p role="alert" className="bg-white p-8 text-center text-red-600">Could not load support tickets. <button type="button" className="underline" onClick={() => ticketsQuery.refetch()}>Retry</button></p> : <div className="w-full bg-white rounded-[14px] relative z-10 py-2.5 shadow-xs overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <table className="w-full min-w-[1380px] border-collapse text-left">

              {/* ----------------------------------------------- Table Headings ----------------------------------------------- */}
              <thead>
                <tr className="border-b border-child-of-light text-sm xl:text-base font-medium text-liberty-blue font-poppins">
                  {headers.map((head) => (
                    <th key={head} className="py-2.5 px-[14px] whitespace-nowrap last:pr-6">
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>

              {/* ----------------------------------------------- Table Rows ----------------------------------------------- */}
              <tbody className="font-lato text-sm xl:text-base text-dim-grey">
                {tickets.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-child-of-light h-20 hover:bg-dr-white"
                  >
                    {/* Navigates to the detailed view of the clicked ticket */}
                    <td className="py-2 px-[14px] whitespace-nowrap">
                      <Link
                        to={`/support/tickets/${item.id}`}
                        className="font-medium text-dim-grey hover:text-azul"
                      >
                        {item.id}
                      </Link>
                    </td>

                    {/* Stacks user name above their role */}
                    <td className="py-2 px-[14px]">
                      <div className="flex flex-col leading-tight">
                        <div className="font-medium whitespace-nowrap">{item.user}</div>
                        <div className="text-xs text-shadow-gargoyle whitespace-nowrap mt-0.5">{item.role}</div>
                      </div>
                    </td>

                    <td className="py-2 px-[14px] whitespace-nowrap">{item.subject}</td>
                    <td className="py-2 px-[14px] whitespace-nowrap">{item.category}</td>
                    <td className="py-2 px-[14px] whitespace-nowrap">{item.priority}</td>

                    {/* Renders color-coded status badge */}
                    <td className="py-2 px-[14px] whitespace-nowrap">
                      <TicketsStatus status={item.status} />
                    </td>

                    <td className="py-2 px-[14px] whitespace-nowrap">{item.createdDate}</td>
                    <td className="py-2 px-[14px] whitespace-nowrap">{item.lastUpdated}</td>

                    {/* Quick action buttons for video call, message, and agent assignment */}
                    <td className="py-2 px-[14px] whitespace-nowrap pr-6">
                      <div className="flex items-center justify-end gap-5">
                        <Link to={`/support/tickets/${encodeURIComponent(item.id)}`} title="Open conversation" aria-label={`Open conversation for ${item.id}`} className="cursor-pointer">
                          <img src={writeMessageIcon} alt="Message" />
                        </Link>
                        <button type="button" className="cursor-pointer" title="Assignment is managed by Admin" aria-label="Assignment is managed by Admin" disabled>
                          <img src={userPlusIcon} alt="Assign" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>}
          {!ticketsQuery.isLoading && !ticketsQuery.isError && tickets.length === 0 && <p className="bg-white p-8 text-center text-dim-grey">No support tickets match these filters.</p>}

        </div>

        {/* ----------------------------------------------- Pagination Controls ----------------------------------------------- */}
        <div className="w-full">
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            totalEntries={pagination.total}
            pageSize={10}
            onPageChange={setPage}
          />
        </div>

      </div>
    </div>
  );
};

export default SupportTickets;
