import searchIcon from "../../../assets/icons/general/search.svg";
// Props:
// value    = current text entered in the search box.
// onChange = function that updates the search text.
const DoctorSearch = ({ value, onChange }) => (

// Container for the search icon and input with horizontal alignment and styling.
  <label className="flex h-[64px] w-full min-w-0 items-center gap-3 rounded-[14px] border border-bellflower-blue bg-white p-[14px] opacity-100 focus-within:border-royal-blue focus-within:ring-2 focus-within:ring-royal-blue/20">

    {/* Display the search icon on the left side of the input. */}
    <img src={searchIcon} alt=""
      aria-hidden="true"
      className="h-7 w-7 shrink-0"
    />

    {/* Input to search doctors by name, specialty, or symptoms. */}
    <input
      type="search"
      aria-label="Search doctors"
      value={value}
      onChange={(event) => onChange(event.target.value)}

      placeholder="Search doctor, specialty, symptoms"
      className="min-w-0 flex-1 bg-transparent font-lato text-base text-dim-grey outline-none placeholder:text-dim-grey"
    />
  </label>
);
export default DoctorSearch;