import searchIcon from "../../../assets/icons/general/search.svg";


const NotificationSearch = ({ value, onChange }) => {
  return (
    <label className="flex h-12 w-full items-center gap-3 rounded-[14px] border border-bellflower-blue bg-white px-4 transition-colors focus-within:border-apocyan 640:h-[63px] 640:px-6 1800:w-[529px] 1800:shrink-0">
      <img
        src={searchIcon}
        alt=""
        aria-hidden="true"
        className="h-5 w-5 shrink-0 object-contain 640:h-6 640:w-6"
      />

      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search Notifications"
        aria-label="Search notifications"
        className="w-full border-none bg-transparent font-lato text-sm text-graphite outline-none placeholder:text-dim-grey 640:text-base"
      />
    </label>
  );
};

export default NotificationSearch;
