import { Link, useNavigate } from "react-router-dom";
// Icons
import doctorIcon from "../../../assets/icons/patient/doctor_icon.svg";
import locationIcon from "../../../assets/icons/patient/location_icon.svg";
import languageIcon from "../../../assets/icons/patient/language_icon.svg";
import rateIcon from "../../../assets/icons/patient/rate_icon.svg";
import chatIcon from "../../../assets/icons/patient/chat_icon.svg";
import videoIcon from "../../../assets/icons/patient/videocall_icon.svg";
// Same style for Chat and Video links (30px row item)
const linkClass =
  "inline-flex h-[30px] shrink-0 items-center gap-2.5 rounded px-0.5 font-lato text-xs leading-[14px] text-royal-blue";
// One doctor card (data comes from Doctor_Data.js)
const DoctorCard = ({ doctor }) => {
  const online = doctor.status === "Available";
  // Details page link
  const detailsUrl = `/patient/doctors/${doctor.id}`;
  const navigate = useNavigate();

  return (
    // No fixed height: card grows with its content
    <article onClick={() => navigate(detailsUrl)} className="flex min-w-0 cursor-pointer flex-col rounded-[10px] border border-lilac-murmur bg-white p-3.5">
      {/* Top: photo + basic info */}
      <div className="flex min-w-0 items-center gap-4 sm:gap-6">

        {/* Photo with green/red dot (mobile 56px, sm+: 66px) */}
        <div className="relative h-14 w-14 shrink-0 sm:h-[66px] sm:w-[66px]">
          <img
            src={doctor.image || doctorIcon}
            alt={doctor.name}
            className="h-full w-full rounded-full bg-cloud-break object-cover"
          />
          <span
            className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border border-wild-sand ${
              online ? "bg-atomic-green" : "bg-whero-red"
            }`}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {/* Name + Online/Offline badge (27px) */}
          <div className="flex h-[27px] min-w-0 items-center justify-between gap-2 px-1.5">
            <h3 className="truncate font-poppins text-lg font-medium leading-[27px] text-black">
              {doctor.name}
            </h3>
            {/* Badge (26px) */}
            <span
              className={`inline-flex h-[26px] w-[70px] shrink-0 items-center justify-center rounded-full font-lato text-xs ${
                online
                  ? "bg-honeydew-green text-welsh-green"
                  : "bg-cloud-gray text-santas-grey"
              }`}
            >
              {online ? "Online" : "Offline"}
            </span>
          </div>

          {/* Specialty (23px) */}
          <p className="flex min-h-[23px] w-[240px] max-w-full items-center rounded bg-periwinkle-white px-1 font-lato text-base leading-[19px] text-byzantine-night-blue">
            <span className="truncate">{doctor.specialty}</span>
          </p>

          {/* Experience (23px) */}
          <p className="flex min-h-[23px] items-center px-1 font-lato text-base leading-[19px] text-dim-grey">
            {doctor.experience} of experience
          </p>

          {/* Stars + total reviews (24px) */}
          <div className="flex min-h-[24px] flex-wrap items-center gap-x-4">
            <img src={rateIcon} alt={`${doctor.rating} out of 5 stars`}
              className="h-6 w-[136px] shrink-0"
              />
            <span className="font-lato text-base leading-[19px] text-black">
              ({doctor.reviews})
            </span>
          </div>
        </div>
      </div>

      {/* Bottom: location, language, fee, buttons */}
      <div className="mt-[7px] flex w-full min-w-0 flex-col gap-3 border-t border-lilac-murmur pt-2">

        {/* Location + language (20px) */}
        <div className="flex min-h-[20px] w-full flex-wrap items-center gap-x-3 gap-y-1 font-lato text-sm leading-[17px] text-dark-prince">
          <span className="inline-flex items-center gap-1.5">
            <img src={locationIcon} alt="" className="h-5 w-5 shrink-0" />
            {doctor.location}
          </span>
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <img src={languageIcon} alt="" className="h-5 w-5 shrink-0" />
            <span className="truncate">{doctor.language}</span>
          </span>
        </div>

        {/* Fee + action buttons (wraps to 2 lines when space is less) */}
        <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2">
          {/* Fee chip (26px) */}
          <span className="inline-flex h-[26px] shrink-0 items-center justify-center rounded bg-periwinkle-white px-2 font-lato text-xs leading-[14px] text-royal-indigo">
            ₹{doctor.fee} Consultation fee
          </span>

          {/* Mobile: full width (space-between). sm+: right aligned */}
          <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 sm:w-auto sm:justify-end">
            <Link to={`/patient/messages?doctorId=${encodeURIComponent(doctor.id)}`} onClick={(event) => event.stopPropagation()} className={linkClass}>
              <img src={chatIcon} alt="" className="h-[18px] w-[18px]" />
              Chat
            </Link>

            <Link to={`/patient/appointments?step=get-started&docId=${encodeURIComponent(doctor.id)}`} onClick={(event) => event.stopPropagation()} className={linkClass}>
              <img src={videoIcon} alt="" className="h-[18px] w-[18px]" />
              Video
            </Link>

            {/* Button (26px) */}
            <button
              onClick={(event) => {
                event.stopPropagation();
                navigate(`/patient/appointments?step=get-started&docId=${encodeURIComponent(doctor.id)}`);
              }}
              className="inline-flex h-[26px] w-[116px] shrink-0 items-center justify-center rounded bg-royal-azure px-2 font-lato text-xs leading-[14px] text-white">
              Book Appointment
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
export default DoctorCard;
