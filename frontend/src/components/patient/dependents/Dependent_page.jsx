import arrowIcon from "../../../assets/icons/patient/left_arrowhead.svg";
import Dependent_card from "./Dependent_card";

const Dependent_page = ({ dependents, onViewProfile }) => {
  return (
    <div className="flex w-full flex-col gap-4 rounded-2xl bg-cloud-break p-3 sm:p-4 1024:p-5">
      <div className="flex w-full flex-wrap items-center justify-between gap-3">
        <p className="font-poppins font-medium text-charcoal text-[clamp(16px,1.1vw,20px)]">
          My Dependents
        </p>

        <button
          type="button"
          className="flex items-center gap-2 font-poppins text-royal-blue text-[clamp(20px,1.1vw,24px)]"
        >
          <span>View all</span>
          <img src={arrowIcon} alt="" className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {dependents.map((item) => (
          <Dependent_card
            key={item.id}
            dependent={item}
            onViewProfile={onViewProfile}
          />
        ))}
      </div>
    </div>
  );
};

export default Dependent_page;