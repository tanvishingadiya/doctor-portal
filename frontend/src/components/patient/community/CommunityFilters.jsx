// ----------------- Default filter options -------------------//
// Shown when a page does not provide its own filter list.
const DEFAULT_FILTERS = ['All', 'Latest', 'Trending', 'Recommended'];

// Renders scrollable filter tabs and reports selections to the parent component.
// activeFilter controls the selected state; onFilterChange is optional.
const CommunityFilters = ({
  filters = DEFAULT_FILTERS,
  activeFilter,
  onFilterChange,
}) => {
  // Marks the selected filter and notifies the parent when another is chosen.
  return (
    <div
      className="flex flex-nowrap items-center gap-[10px] 420:gap-[16px] 1024:gap-[20px] 1280:gap-[24px] shrink-0 max-w-full overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      role="tablist"
      aria-label="Feed filters"
    >
      {filters.map((filter) => {
        const isActive = activeFilter === filter;

        // Keep the accessible selected state in sync with the visual styling.
        return (
          <button
            key={filter}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onFilterChange?.(filter)}
            className={`shrink-0 whitespace-nowrap font-poppins font-normal text-[clamp(12px,2vw,18px)] text-black p-[8px] 420:p-[10px] 1024:p-[14px] rounded-[10px] 1024:rounded-[14px] border-[1px] border-bellflower-blue inline-flex items-center transition-colors cursor-pointer ${
              isActive ? 'bg-moon-white' : 'bg-white hover:bg-moon-white'
            }`}
          >
            {filter}
          </button>
        );
      })}
    </div>
  );
};

export default CommunityFilters;
