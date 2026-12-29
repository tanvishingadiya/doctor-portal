/* Invoice tab */
import { useEffect, useState } from "react";
import {
  formatDisplayDate,
  getInvoices,
} from "../../../../services/patient/appointmentservice";

const headers = ["Date", "Service", "Doctor", "Amount", "Payment Method", "Status", "Action"];

const InvoiceTab = ({ appointmentId }) => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const rows = await getInvoices(appointmentId);
        if (active) setPayments(rows);
      } finally {
        if (active) setLoading(false);
      }
    };
    if (appointmentId) load();
    return () => {
      active = false;
    };
  }, [appointmentId]);

  return (
    <section className="flex min-w-0 flex-col gap-[17px] rounded-2xl bg-cloud-break px-[10px] py-5">
      <h3 className="font-poppins text-[20px] font-medium leading-[30px] text-noble-black">
        Payment History
      </h3>

      <div className="overflow-x-auto rounded-[10px] border border-lilac-murmur bg-white">
        <table className="w-full min-w-[720px] text-left">
          <thead className="bg-cloud-gray">
            <tr>
              {headers.map((header) => (
                <th
                  key={header}
                  className="px-4 py-3 font-poppins text-[14px] font-medium text-comfort-graphite sm:px-6"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center font-poppins text-sm text-dim-grey">
                  Loading invoices...
                </td>
              </tr>
            ) : payments.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center font-poppins text-sm text-dim-grey">
                  No payment records found for this appointment.
                </td>
              </tr>
            ) : (
              payments.map((payment) => (
                <tr key={payment.payment_id} className="border-t border-lilac-murmur">
                  <td className="px-4 py-4 font-poppins text-[14px] text-black sm:px-6">
                    {formatDisplayDate(payment.payment_date)}
                  </td>
                  <td className="px-4 py-4 font-poppins text-[14px] text-dim-grey! sm:px-6">
                    {payment.service_name}
                  </td>
                  <td className="px-4 py-4 font-poppins text-[14px] text-dim-grey! sm:px-6">
                    {payment.doctor_name || "—"}
                  </td>
                  <td className="px-4 py-4 font-poppins text-[14px] text-dim-grey! sm:px-6">
                    ₹{payment.amount}
                  </td>
                  <td className="px-4 py-4 font-poppins text-[14px] text-azul sm:px-6">
                    {payment.payment_method}
                  </td>
                  <td className="px-4 py-4 font-poppins text-[14px] text-liberty-green sm:px-6">
                    {payment.status}
                  </td>
                  <td className="px-4 py-4 sm:px-6">
                    <button
                      type="button"
                      className="whitespace-nowrap rounded-[4px] bg-biloxi-blue px-4 py-2 font-lato text-[14px] leading-[17px] text-white hover:bg-medium-persian-blue"
                    >
                      View Receipt
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default InvoiceTab;
