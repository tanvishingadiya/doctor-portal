import leftArrow from "../../../assets/icons/support/pagination_arrow_left_icon.svg";
import rightArrow from "../../../assets/icons/support/pagination_arrow_right_icon.svg";

const Pagination = ({ page, pageSize, total, totalPages, onPageChange }) => {
  const pageCount = Math.max(1, totalPages || 1);
  const startEntry = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endEntry = Math.min(page * pageSize, total);

  // Match the patient portal's compact arrow and page button layout while
  // keeping a moving five-page window for long server-paginated lists.
  const windowStart = Math.max(1, Math.min(page - 2, pageCount - 4));
  const pages = Array.from({ length: Math.min(5, pageCount) }, (_, index) => windowStart + index);
  const arrowButton = "flex h-6 w-6 cursor-pointer items-center justify-center hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <nav aria-label="Pagination" className="flex w-full select-none flex-col items-center justify-between gap-3 px-1 font-libre text-sm text-carbon-fibre sm:flex-row sm:text-base">
      <p aria-live="polite" className="m-0">Showing {startEntry} to {endEntry} of {total} entries</p>

      <div className="flex items-center gap-2 sm:gap-2.5">
        <button
          type="button"
          className={arrowButton}
          disabled={page <= 1 || total === 0}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          aria-label="Previous page"
        >
          <img src={leftArrow} alt="" aria-hidden="true" className="h-3 w-3" />
        </button>

        {pages.map((number) => (
          <button
            key={number}
            type="button"
            aria-label={`Page ${number}`}
            aria-current={number === page ? "page" : undefined}
            onClick={() => onPageChange(number)}
            className={`flex h-6 min-w-6 items-center justify-center rounded px-1 ${number === page ? "bg-silver-cross font-medium" : "cursor-pointer hover:text-black"}`}
          >
            {number}
          </button>
        ))}

        <button
          type="button"
          className={arrowButton}
          disabled={page >= pageCount || total === 0}
          onClick={() => onPageChange(Math.min(pageCount, page + 1))}
          aria-label="Next page"
        >
          <img src={rightArrow} alt="" aria-hidden="true" className="h-3 w-3" />
        </button>
      </div>
    </nav>
  );
};

export default Pagination;
