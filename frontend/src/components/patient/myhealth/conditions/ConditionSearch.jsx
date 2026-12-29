import MagnifyingGlass from "../../../../assets/icons/patient/magnifying.svg"
const ConditionSearch = ({ value, onChange }) => {
  return (
    <div className="flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-xl border border-blue-100 bg-white px-4 py-3">
      <img src={MagnifyingGlass} alt="Manifying Glass" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search condition..."
        className="min-w-0 w-full bg-transparent font-poppins text-[clamp(12px,2vw,16px)] outline-none placeholder:text-dim-gray"
      />
    </div>
  );
};

export default ConditionSearch;
