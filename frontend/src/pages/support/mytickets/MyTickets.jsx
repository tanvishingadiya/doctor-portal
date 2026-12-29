// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { dummyTickets } from '../../../data/support/MyTickets.js';
import TicketsStatus from '../../../components/support/TicketsStatus.jsx';
import TicketFilterBar from '../../../components/support/TicketFilterBar.jsx';
import Pagination from '../../../components/support/Pagination.jsx';
import eyeIcon from '../../../assets/icons/support/eye_icon.svg';
import {
  fetchMyTickets,
  getSupportToken,
} from '../../../services/support/mySupportApi.js';

// -------------------------------------------------------- Table Data -----------------------------------------------//
const tableHeaders = ['Ticket ID', 'Subject', 'Category', 'Status', 'Created Date', 'Last Updated', 'Action'];
const pageSize = 5;

const categoryAliases = {
  'technical issue': ['technical', 'technical issue'],
  'billing / payment': ['billing', 'billing / payment'],
  'account / profile': ['account', 'account / profile'],
};

// -------------------------------------------------------- Component -----------------------------------------------//
const MyTickets = () => {
  const navigate = useNavigate();

  // -------------------------------------------------------- Component States -----------------------------------------------//
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('All Status');
  const [category, setCategory] = useState('Category');
  const [selectedDate, setSelectedDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [apiTickets, setApiTickets] = useState([]);
  const [apiPagination, setApiPagination] = useState({ page: 1, limit: pageSize, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const hasToken = Boolean(getSupportToken());

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!hasToken) return undefined;

    let active = true;

    (async () => {
      await Promise.resolve();
      if (!active) return;

      setLoading(true);
      setError('');

      try {
        const response = await fetchMyTickets({
          page: currentPage,
          limit: pageSize,
          status,
          category,
          date: selectedDate,
          search: debouncedSearch,
        });
        if (!active) return;

        setApiTickets(Array.isArray(response.data) ? response.data : []);
        setApiPagination(
          response.pagination || { page: currentPage, limit: pageSize, total: 0, totalPages: 1 }
        );
      } catch (err) {
        if (!active) return;
        setApiTickets([]);
        setError(err.message || 'Unable to load tickets');
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [hasToken, currentPage, status, category, selectedDate, debouncedSearch]);

  // Frontend filtering fallback when no auth token is set in browser
  const localFilteredTickets = useMemo(() => {
    const query = search.trim().toLowerCase();
    const statusFilter = status.trim().toLowerCase();
    const categoryFilter = category.trim().toLowerCase();

    return dummyTickets.filter((ticket) => {
      if (statusFilter && statusFilter !== 'all status') {
        if (ticket.status.toLowerCase() !== statusFilter) return false;
      }

      if (categoryFilter && categoryFilter !== 'category') {
        const ticketCat = ticket.category.toLowerCase();
        const allowed = categoryAliases[categoryFilter] || [categoryFilter];
        if (!allowed.includes(ticketCat)) return false;
      }

      if (selectedDate && ticket.createdDate !== selectedDate) {
        return false;
      }

      if (query) {
        const matchesId = ticket.id.toLowerCase().includes(query);
        const matchesSubject = ticket.subject.toLowerCase().includes(query);
        const matchesCategory = ticket.category.toLowerCase().includes(query);
        if (!matchesId && !matchesSubject && !matchesCategory) return false;
      }

      return true;
    });
  }, [search, status, category, selectedDate]);

  const localTotalPages = Math.ceil(localFilteredTickets.length / pageSize) || 1;
  const localSafePage = Math.min(currentPage, localTotalPages);
  const localTickets = localFilteredTickets.slice(
    (localSafePage - 1) * pageSize,
    localSafePage * pageSize
  );

  const tickets = hasToken ? apiTickets : localTickets;
  const pagination = hasToken
    ? apiPagination
    : {
        page: localSafePage,
        limit: pageSize,
        total: localFilteredTickets.length,
        totalPages: localTotalPages,
      };

  const handleStatusChange = (value) => {
    setStatus(value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (value) => {
    setCategory(value);
    setCurrentPage(1);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleDateChange = (value) => {
    setSelectedDate(value);
    setCurrentPage(1);
  };

  return (
    <div className="w-full min-h-screen bg-white p-4 sm:p-5 lg:p-6 font-poppins">
      <div className="w-full flex flex-col gap-6">
        <div className="w-full bg-venerable-white rounded-2xl p-3 sm:p-4 md:p-5 flex flex-col gap-4">

          {/* ----------------------------------------------- Filters ----------------------------------------------- */}
          <TicketFilterBar
            selectedStatus={status}
            setSelectedStatus={handleStatusChange}
            selectedCategory={category}
            setSelectedCategory={handleCategoryChange}
            searchQuery={search}
            setSearchQuery={handleSearchChange}
            selectedDate={selectedDate}
            setSelectedDate={handleDateChange}
          />

          {error && (
            <div className="rounded-xl border border-whero-red/40 bg-white px-4 py-2.5 text-sm text-whero-red">
              {error}
            </div>
          )}

          {/* ----------------------------------------------- Tickets Table ----------------------------------------------- */}
          <div className="w-full bg-white rounded-xl py-2.5 shadow-xs overflow-x-auto">
            <table className="w-full min-w-225 border-collapse text-left">
              <thead>
                <tr className="border-b border-child-of-light text-sm xl:text-base font-medium text-liberty-blue">
                  {tableHeaders.map((header) => (
                    <th key={header} className={`py-5 px-4 whitespace-nowrap font-medium ${header === 'Action' ? 'text-center' : ''}`}>
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="font-lato text-sm md:text-base text-dim-grey">
                {loading && (
                  <tr>
                    <td colSpan={tableHeaders.length} className="px-4 py-10 text-center text-dim-grey">
                      Loading tickets...
                    </td>
                  </tr>
                )}

                {!loading && tickets.map((ticket) => {
                  const ticketCode = ticket.ticket_code || String(ticket.id);
                  return (
                    <tr key={ticket.id} className="border-b border-child-of-light">
                      <td className="py-5 px-4 whitespace-nowrap">{ticketCode}</td>
                      <td className="py-5 px-4 whitespace-nowrap">{ticket.subject}</td>
                      <td className="py-5 px-4 whitespace-nowrap">{ticket.category}</td>
                      <td className="py-5 px-4 whitespace-nowrap"><TicketsStatus status={ticket.status} /></td>
                      <td className="py-5 px-4 whitespace-nowrap">{ticket.createdDate}</td>
                      <td className="py-5 px-4 whitespace-nowrap">{ticket.lastUpdated}</td>
                      <td className="py-5 px-4 whitespace-nowrap text-center">
                        <button
                          type="button"
                          title="View ticket details"
                          onClick={() => navigate(`/support/my-tickets/${ticketCode}`, { state: { ticket } })}
                          className="cursor-pointer hover:opacity-75 transition-opacity"
                        >
                          <img src={eyeIcon} alt="view" className="w-5 h-5 lg:w-6 lg:h-6" />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {!loading && tickets.length === 0 && (
                  <tr>
                    <td colSpan={tableHeaders.length} className="px-4 py-10 text-center text-dim-grey">
                      No tickets found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ----------------------------------------------- Pagination ----------------------------------------------- */}
        <Pagination
          currentPage={pagination.page || currentPage}
          totalPages={pagination.totalPages || 1}
          totalEntries={pagination.total || 0}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
};

export default MyTickets;
