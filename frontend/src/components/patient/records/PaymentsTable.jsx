
// -------------------------------------------------------- All Imports -------------------------------------------------------- //

// Import icons for payment actions.
import previewIcon from "../../../assets/icons/patient/preview_icon.svg";
import purpleDownloadIcon from "../../../assets/icons/patient/purple_downloadicon.svg";

// -------------------------------------------------------- Common Styles -------------------------------------------------------- //

// Common styling for payment table headings.
const tableHeadClass =
  "px-[12px] sm:px-[14px] md:px-[16px] lg:px-[20px] xl:px-[24px] text-left font-poppins font-medium text-[13px] md:text-[15px] lg:text-[16px] xl:text-[18px] leading-[1.5] text-carbon-fibre whitespace-nowrap";

// Common styling for payment table cells.
const tableCellClass =
  "px-[12px] sm:px-[14px] md:px-[16px] lg:px-[20px] xl:px-[24px] font-lato font-normal text-[12px] md:text-[14px] xl:text-[16px] leading-[1.1875] text-dim-grey whitespace-nowrap";

// Common styling for Preview and Download actions.
const actionClass =
  "inline-flex min-h-[44px] aspect-square shrink-0 items-center justify-center cursor-pointer";

// -------------------------------------------------------- Payments Table Component -------------------------------------------------------- //

// Display the payment records received through the payments prop.
const PaymentsTable = ({ payments = [] }) => {
  return (
    <div className="@container/payments w-full min-w-0">

      {/* Allow horizontal scrolling when the table is wider than the screen. */}
      <div
        role="region"
        aria-label="Payment records"
        tabIndex={0}
        className="relative w-full min-w-0 overflow-x-auto overscroll-x-contain rounded-[14px] bg-white p-[10px] px-0 focus-visible:outline-2 focus-visible:outline-azul"
      >

        {/* Display the payment information in a table. */}
        <table className="w-max min-w-full table-auto border-collapse bg-white">

          {/* -------------------------------------------------------- Table Headings -------------------------------------------------------- */}
          {/* Display the column headings for payment details. */}
          <thead>
            <tr className="h-[48px] border-b border-child-of-light bg-pale-lilac md:h-[56px] lg:h-[62px] xl:h-[68px]">

              {/* Payment date column. */}
              <th scope="col" className={tableHeadClass}>
                Date
              </th>

              {/* Payment amount column. */}
              <th scope="col" className={tableHeadClass}>
                Amount
              </th>

              {/* Payment method column. */}
              <th scope="col" className={tableHeadClass}>
                Method
              </th>

              {/* Invoice reference column. */}
              <th scope="col" className={tableHeadClass}>
                Invoice
              </th>

              {/* Payment status column. */}
              <th scope="col" className={tableHeadClass}>
                Status
              </th>

              {/* Provide a heading for the action icons. */}
              <th scope="col" className={tableHeadClass}>
                <span className="sr-only">
                  Actions
                </span>
              </th>
            </tr>
          </thead>

          {/* -------------------------------------------------------- Payment Details -------------------------------------------------------- */}
          {/* Display each payment as a separate table row. */}
          <tbody>
            {payments.map((payment) => (
              <tr
                key={payment.id}
                className="h-[57px] border-b border-child-of-light bg-white last:border-b-0 md:h-[65px] lg:h-[72px] xl:h-[80px]"
              >

                {/* Display the payment date. */}
                <td className={tableCellClass}>
                  {payment.date}
                </td>

                {/* Display the payment amount. */}
                <td className={tableCellClass}>
                  {payment.amount}
                </td>

                {/* Display the payment method. */}
                <td className={tableCellClass}>
                  {payment.method}
                </td>

                {/* Display the invoice reference. */}
                <td className={tableCellClass}>
                  {payment.invoice}
                </td>

                {/* Display the payment status and its color indicator. */}
                <td className={tableCellClass}>
                  <div className="inline-flex items-center gap-1.5 sm:gap-[9px] md:gap-2.5 xl:gap-3">

                    {/* Change the circle color based on the payment status. */}
                    <span
                      aria-hidden="true"
                      className={`block aspect-square h-[12px] shrink-0 rounded-full md:h-[14px] xl:h-[16px] ${
                        payment.status === "Pending"
                          ? "bg-retro-vibe"
                          : payment.status === "Paid"
                            ? "bg-liberty-green"
                            : payment.status === "Failed"
                              ? "bg-whero-red"
                              : "bg-santas-grey"
                      }`}
                    />

                    {/* Display the payment status text. */}
                    <span>
                      {payment.status}
                    </span>
                  </div>
                </td>

                {/* -------------------------------------------------------- Payment Actions -------------------------------------------------------- */}
                {/* Display the Preview and Download icons for each payment. */}
                <td className={tableCellClass}>
                  <div className="-ml-[12px] flex min-w-0 items-center justify-start gap-1.5 sm:gap-2 md:gap-2.5">

                    {/* Display the Preview icon. */}
                    <span
                      className={actionClass}
                      title="Preview"
                    >
                      <img
                        src={previewIcon}
                        alt="Preview"
                        className="block h-[24px] w-auto shrink-0 object-contain"
                      />
                    </span>

                    {/* Display the Download icon. */}
                    <span
                      className={actionClass}
                      title="Download"
                    >
                      <img
                        src={purpleDownloadIcon}
                        alt="Download"
                        className="block h-[22px] w-auto shrink-0 object-contain"
                      />
                    </span>

                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PaymentsTable;
