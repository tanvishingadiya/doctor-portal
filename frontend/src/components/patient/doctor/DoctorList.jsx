import DoctorCard from "./DoctorCard";
import DoctorEmpty from "./DoctorEmpty";

// Reusable component to display a group of doctor cards.
const ResultsPanel = ({
  doctors, 
  onSelect, 
  showHeading = false, 
  reserveHeading = false, 
}) => (
  // Main container for the doctor results panel.
  <section className="flex min-w-0 flex-col gap-[17px] rounded-2xl bg-cloud-break px-[10px] py-5">
    
    {(showHeading || reserveHeading) && (
      <header
        aria-hidden={!showHeading}
        className={`min-h-[49px] shrink-0 items-center rounded-t-xl ${
          showHeading ? "flex" : "doctor-results-reserved-heading"
        }`}
      >
        {/* Display the Doctor Online heading only when showHeading is true. */}
        {showHeading && (
          <h2 className="font-poppins text-2xl font-medium leading-9 text-black">
            Doctor Online
          </h2>
        )}
      </header>
    )}
    
    {/* Container that holds all doctor cards vertically. */}
    <div className="flex min-w-0 flex-col gap-5">

      {/* Loop through the doctors array and display one DoctorCard for each doctor. */}
      {doctors.map((doctor, index) => (
        <DoctorCard

          key={doctor.id ?? doctor.slug ?? index}
          doctor={doctor}
          onSelect={onSelect ? () => onSelect(doctor) : undefined}
        />
      ))}
    </div>
  </section>
);

// Main component responsible for displaying the doctor list.
const DoctorList = ({ doctors = [], onSelect }) => {
  // CASE 1: If there are no doctors, display the empty-state component.
  if (doctors.length === 0) {
    return (
      <div className="w-full min-w-0">
        <DoctorEmpty />
      </div>
    );
  }
  // CASE 2: If there is only one doctor, display one results.
  if (doctors.length < 2) {
    return (
      <div className="w-full min-w-0">
        <ResultsPanel doctors={doctors} onSelect={onSelect}/>
      </div>
    );
  }

  // CASE 3: If there are two or more doctors, split them into two columns.
  const midpoint = Math.ceil(doctors.length / 2);
  const columns = [doctors.slice(0, midpoint), doctors.slice(midpoint)];

  return (
    // Main container for the doctor results layout.
    <div className="doctor-results-container w-full min-w-0">
      <div className="doctor-results-grid grid w-full min-w-0 grid-cols-1 items-start gap-[29px]">
        {columns.map((column, index) => (
          <ResultsPanel
            key={index}
            doctors={column}
            onSelect={onSelect}
            showHeading={index === 0}
          />
        ))}
      </div>
    </div>
  );
};
export default DoctorList;