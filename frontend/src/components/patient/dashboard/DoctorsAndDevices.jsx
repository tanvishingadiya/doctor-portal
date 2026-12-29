import viewAllArrow from "../../../assets/icons/patient/blue_view_right.svg";
import caretDownIcon from "../../../assets/icons/patient/down_arrowhead.svg";
import searchIcon from "../../../assets/icons/general/search.svg";
import locationIcon from "../../../assets/icons/patient/location_icon.svg";
import languageIcon from "../../../assets/icons/patient/language_icon.svg";
import chatIcon from "../../../assets/icons/patient/chat_icon.svg";
import videoIcon from "../../../assets/icons/patient/videocall_icon.svg";
import fitbitLogo from "../../../assets/icons/patient/fitbit.svg";
import appleHealthLogo from "../../../assets/icons/patient/apple_health.svg";
import googleFitLogo from "../../../assets/icons/patient/google_fit.svg";
import samsungHealthLogo from "../../../assets/icons/patient/samsung_health.svg";
import doctorFallback from "../../../assets/icons/patient/doctor_icon.svg";
import { useNavigate } from "react-router-dom";

// The 4 connected devices are fixed, so they are written here with their logo
const devices = [
  { id: "fitbit", name: "Fitbit", logo: fitbitLogo },
  { id: "appleHealth", name: "Apple Health", logo: appleHealthLogo },
  { id: "googleFit", name: "Google Fit", logo: googleFitLogo },
  { id: "samsungHealth", name: "Samsung Health", logo: samsungHealthLogo },
];

//  One filter box 
const FilterBox = ({ text }) => (
  <div className="flex items-center gap-[32px] rounded-[14px] border border-bellflower-blue bg-white p-[14px]">
    <span className="font-Poppins text-[16px] font-normal leading-[24px] text-black">
      {text}
    </span>
    <img src={caretDownIcon} alt="" className="h-[20px] w-[20px]" />
  </div>
);

// One doctor card 
const DoctorCard = ({ doctor, onBook, onChat }) => {
  const available = doctor.status === "Available";
  return (
  <article className="flex min-w-0 flex-col gap-[10px] rounded-[10px] border border-lilac-murmur bg-white p-[14px]">
    {/*  Top: photo + name + status + speciality */}
    <div className="flex items-center gap-3 @min-[701px]/dashboard:gap-[24px]">
      <div className="relative h-[66px] w-[66px] shrink-0">
        <img
          src={doctor.image || doctorFallback}
          alt={doctor.name}
          className="h-[66px] w-[66px] rounded-full object-cover"
        />
        {/* Green online dot */}
        <span className={`absolute bottom-0 right-0 h-[14px] w-[14px] rounded-full border border-wild-sand ${available ? "bg-atomic-green" : "bg-rainy-grey"}`} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-Poppins text-[18px] font-medium leading-[27px] text-black">
            {doctor.name}
          </p>
          <span className="rounded-[24px] bg-honeydew-green px-[10px] py-[6px] font-Lato text-[12px] font-normal leading-[14px] text-welsh-green">
            {available ? "Available" : "Unavailable"}
          </span>
        </div>

        <span className="w-full max-w-[240px] rounded-[4px] bg-periwinkle-white px-[4px] py-[2px] font-Lato text-[16px] font-normal leading-[19px] text-byzantine-night-blue">
          {doctor.specialty}
        </span>
      </div>
    </div>

    {/* Divider line */}
    <div className="border-t-[0.5px] border-lilac-murmur" />

    {/* Info: location + languages */}
    <div className="flex flex-wrap items-center gap-[12px]">
      <div className="flex items-center gap-[6px]">
        <img src={locationIcon} alt="" className="h-[20px] w-[20px]" />
        <span className="font-Lato text-[14px] font-normal leading-[17px] text-dark-prince">
          {doctor.location}
        </span>
      </div>
      <div className="flex items-center gap-[6px]">
        <img src={languageIcon} alt="" className="h-[20px] w-[20px]" />
        <span className="font-Lato text-[14px] font-normal leading-[17px] text-dark-prince">
          {doctor.language || "Languages not listed"}
        </span>
      </div>
    </div>

    {/*  Bottom */}
    <div className="flex flex-wrap items-center justify-between gap-[12px]">
      <span className="rounded-[4px] bg-periwinkle-white px-[8px] py-[6px] font-Lato text-[12px] font-normal leading-[14px] text-royal-indigo">
        {doctor.feeLabel}
      </span>

      <div className="flex flex-wrap items-center gap-[12px]">
          <button type="button" onClick={onChat} className="flex items-center gap-[10px] px-[2px] py-[6px]">
          <img src={chatIcon} alt="" className="h-[18px] w-[18px]" />
          <span className="font-Lato text-[12px] font-normal leading-[14px] text-byzantine-night-blue">
            Chat
          </span>
        </button>

          <button type="button" onClick={onChat} className="flex items-center gap-[10px] px-[2px] py-[6px]">
          <img src={videoIcon} alt="" className="h-[18px] w-[18px]" />
          <span className="font-Lato text-[12px] font-normal leading-[14px] text-azul">
            Video
          </span>
        </button>

        <button
          type="button"
          onClick={onBook}
          className="rounded-[4px] bg-azul px-[8px] py-[6px] font-Lato text-[12px] font-normal leading-[14px] text-white"
        >
          Book Appointment
        </button>
      </div>
    </div>
  </article>
  );
};

// Only "doctors" comes from dummy data. All other texts are fixed.
const DoctorsAndDevices = ({ doctors = [], doctorsLoading = false, doctorsError = "" }) => {
  const navigate = useNavigate();

  return (
    // ONE outer card for both parts
    <section className="flex w-full flex-col gap-[40px] rounded-[16px] bg-cloud-break p-[20px] @min-[701px]/dashboard:gap-[70px]">
      {/* PART 1: ONLINE DOCTORS */}
      <div className="flex flex-col gap-[20px]">
        <div className="flex items-center justify-between">
          <h2 className="font-Poppins text-[20px] font-bold leading-[30px] text-black">
            Doctors
          </h2>
          <button
            type="button"
            className="flex items-center gap-[4px]"
            onClick={() => navigate("/patient/doctors")}
          >
            <span className="font-Lato text-[20px] font-semibold leading-[24px] text-azul">
              View all
            </span>
            <img src={viewAllArrow} alt="" className="h-[20px] w-[17px]" />
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-[10px]">
          {/* Row 1: 3 boxes spread evenly */}
          <div className="flex flex-wrap items-center justify-between gap-[10px]">
            <FilterBox text="All Locations" />
            <FilterBox text="All Specialties" />
            <FilterBox text="All Languages" />
          </div>

          {/* Row 2: fee box + search box */}
          <div className="flex flex-col gap-[10px] @min-[701px]/dashboard:flex-row @min-[701px]/dashboard:items-center @min-[701px]/dashboard:gap-[20px]">
            <div className="self-start">
              <FilterBox text="Any Fee Range" />
            </div>

            <div className="flex flex-1 items-center gap-[12px] rounded-[14px] border border-bellflower-blue bg-white p-[14px]">
              <img src={searchIcon} alt="" className="h-[28px] w-[28px]" />
              <span className="font-Lato text-[16px] font-normal leading-[19px] text-dim-grey">
                Search doctor by name
              </span>
            </div>
          </div>
        </div>

        {/* Doctor cards: one per doctor in the dummy data */}
        {doctorsLoading && <p role="status" className="text-sm text-dim-grey">Loading doctors…</p>}
        {doctorsError && <p role="alert" className="text-sm text-whero-red">{doctorsError}</p>}
        {!doctorsLoading && !doctorsError && !doctors.length && <p className="text-sm text-dim-grey">No doctors are available right now.</p>}
        {doctors.map((doctor) => (
          <DoctorCard
            key={doctor.id}
            doctor={doctor}
            onBook={() => navigate(`/patient/appointments?step=get-started&docId=${encodeURIComponent(doctor.id)}`)}
            onChat={() => navigate(`/patient/messages?doctorId=${encodeURIComponent(doctor.id)}`)}
          />
        ))}
      </div>

      {/* PART 2: CONNECTED DEVICES (all fixed) */}
      <div className="flex flex-col gap-[40px]">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <h2 className="font-Lato text-[22px] font-bold leading-[28px] text-black @min-[701px]/dashboard:text-[28px] @min-[701px]/dashboard:leading-[34px]">
            Connected Devices
          </h2>
          <button
            type="button"
            className="flex items-center gap-[4px]"
            onClick={() => navigate("/patient/devices")}
          >
            <span className="font-Lato text-[18px] font-semibold leading-[24px] text-azul @min-[701px]/dashboard:text-[24px] @min-[701px]/dashboard:leading-[29px]">
              View all
            </span>
            <img src={viewAllArrow} alt="" className="h-[20px] w-[17px]" />
          </button>
        </div>

        {/* One row per device */}
        {devices.map((device) => (
          <button
            key={device.id}
            type="button"
            className="flex w-full items-center justify-between gap-3 rounded-[14px] border border-rainy-grey bg-white px-3 py-3 @min-[701px]/dashboard:gap-[40px] @min-[701px]/dashboard:px-[21px] @min-[701px]/dashboard:py-[15px]"
          >
            <div className="flex items-center gap-[12px]">
              <img src={device.logo} alt="" className="h-[36px] w-[36px]" />
              <span className="font-Poppins text-[20px] font-normal leading-[30px] text-dark-prince">
                {device.name}
              </span>
            </div>

            <img src={viewAllArrow} alt="" className="h-[20px] w-[17px]" />
          </button>
        ))}
      </div>
    </section>
  );
};

export default DoctorsAndDevices;
