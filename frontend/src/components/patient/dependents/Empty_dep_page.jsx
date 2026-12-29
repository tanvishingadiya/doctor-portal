import emptyIllustration from "../../../assets/icons/patient/no_dependent.svg";

const Empty_dep_page = () => {
  return (
    <div className="flex flex-col items-center justify-center gap-4 w-full py-20">
      <img
        src={emptyIllustration}
        alt="No dependents"
        className="w-64 h-64 object-contain"
      />
      <p className="font-poppins text-sm text-dim-grey">No Dependents Added</p>
    </div>
  );
};

export default Empty_dep_page;