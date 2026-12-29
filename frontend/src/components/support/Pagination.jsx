// -------------------------------------------------------- All imports ----------------------------------------------------//
import leftArrow from "../../assets/icons/support/pagination_arrow_left_icon.svg";
import rightArrow from "../../assets/icons/support/pagination_arrow_right_icon.svg";

// -------------------------------------------------------- Common Styles -----------------------------------------------//
// Style for previous and next buttons
const arrowBtn =
  "w-6 h-6 flex items-center justify-center cursor-pointer hover:opacity-75 disabled:opacity-40 disabled:cursor-not-allowed";

// -------------------------------------------------------- Component -----------------------------------------------//
const Pagination = ({ currentPage, totalPages, totalEntries, pageSize, onPageChange }) => {
  // -------------------------------------------------------- Entries Calculation -----------------------------------------------//
  // Text: "Showing 1 to 5 of 5 entries"
  const startEntry = totalEntries === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endEntry = Math.min(currentPage * pageSize, totalEntries);

  // -------------------------------------------------------- Page Numbers -----------------------------------------------//
  // Design shows 5 page buttons even when there is only 1 page
  const buttonCount = totalPages > 1 ? totalPages : 5;
  const pages = Array.from({ length: buttonCount }, (_, i) => i + 1);

  return (
    <div className="w-full flex flex-col sm:flex-row items-center sm:justify-between gap-3 font-libre text-sm sm:text-base text-carbon-fibre select-none px-1">
      {/* ----------------------------------------------- Left Side: Entries Text ----------------------------------------------- */}
      <p>
        Showing {startEntry} to {endEntry} of {totalEntries} entries
      </p>

      {/* ----------------------------------------------- Right Side: Pagination Buttons ----------------------------------------------- */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Previous page, disabled on the first page */}
        <button
          type="button"
          className={arrowBtn}
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
        >
          <img src={leftArrow} alt="Previous" className="w-3 h-3" />
        </button>

        {/* Page numbers, current page is highlighted */}
          {pages.map((page) => (
            <button
               key={page}
               type="button"
               disabled={page > totalPages}
               onClick={() => onPageChange(page)}
               className={`w-6 h-6 flex items-center justify-center rounded ${
                  page === currentPage ? "bg-silver-cross font-medium" : ""
                 } ${page > totalPages ? "cursor-default" : "cursor-pointer hover:text-black"}`}
                  >
                  {page}
            </button>
          ))}

        {/* Next page, disabled on the last page */}
        <button
          type="button"
          className={arrowBtn}
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
        >
          <img src={rightArrow} alt="Next" className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;