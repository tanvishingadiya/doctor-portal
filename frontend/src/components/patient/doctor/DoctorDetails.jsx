import doctorIcon from "../../../assets/icons/patient/doctor_icon.svg";
import backIcon from "../../../assets/icons/patient/back_button.svg";
import locationIcon from "../../../assets/icons/patient/location_icon.svg";
import languageIcon from "../../../assets/icons/patient/language_icon.svg";
import rateIcon from "../../../assets/icons/patient/rate_icon.svg";

// Reusable styles
const bodyText = "font-lato text-base/[19px] text-black";
const chip = "rounded bg-periwinkle-white px-2 py-1.5";

// Reusable section with title
const Section = ({ title, big, children }) => (
  <section className="min-w-0 rounded-2xl bg-cloud-break px-2.5 py-5">
    <h2 className={`mb-[17px] flex min-h-[49px] items-center font-poppins font-medium text-black ${big ? "text-2xl/none " : "text-xl/none"}`}>
      {title}
    </h2>
    {children}
  </section>
);

// White content box
const WhiteBox = ({ children }) => (
  <div className="flex flex-col gap-3.5 rounded-[14px] bg-white px-2.5 pb-5">{children}</div>
);

// Reusable content block
const Block = ({ title, children }) => (
  <article className="border-b border-bellflower-blue px-3 py-[15px] last:border-b-0 sm:px-5">
    <h3 className="mb-[18px] font-lato text-xl/6 font-medium text-dim-grey">{title}</h3>
    {children}
  </article>
);

// Display list items
const List = ({ items }) => (
  <ul className="flex flex-col gap-2.5">
    {items?.map((item) => (
      <li key={item} className={`px-1.5 ${bodyText}`}>{item}</li>
    ))}
  </ul>
);

// Show selected doctor details
const DoctorDetails = ({ doctor, onBack }) => {
  // Check doctor availability
  const isOnline = doctor.status === "Available";

  return (
    <div className="w-full min-w-0 bg-white px-3 py-4 sm:px-5">
      <div className="mx-auto flex max-w-full flex-col gap-5 xl:gap-[10px]">

        {/* Back to doctor list */}
        <button type="button" onClick={onBack}
          className="inline-flex items-center gap-[9px] self-end rounded-md p-[5px] font-lato text-lg/[22px] text-[#2563EB] hover:bg-white">
          <img src={backIcon} alt="" className="h-6 w-6" />
          Back
        </button>
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,0.98fr)_minmax(0,1fr)] xl:gap-4">

          {/* Left column */}
          <div className="flex min-w-0 flex-col gap-5 sm:gap-[30px]">

            {/* Doctor profile card */}
            <Section title="Doctor Online">
              <article className="rounded-[10px] border border-lilac-murmur bg-white p-3.5">
                <div className="flex min-h-[109px] items-center gap-4 sm:gap-6">

                  {/* Doctor photo and status */}
                  <div className="relative h-14 w-14 shrink-0 sm:h-[66px] sm:w-[66px]">
                    <img src={doctor.image ?? doctorIcon} alt={doctor.name} className="h-full w-full rounded-full bg-cloud-break object-cover" />
                    <span className={`absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full border border-wild-sand ${isOnline ? "bg-atomic-green" : "bg-santas-grey"}`} />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    {/* Doctor name and status */}
                    <div className="flex items-center justify-between gap-2 px-1.5">
                      <h3 className="truncate font-poppins text-lg/[27px] font-medium text-black">{doctor.name}</h3>
                      <span className={`inline-flex h-[26px] w-[70px] shrink-0 items-center justify-center rounded-full font-lato text-xs/[14px] ${isOnline ? "bg-honeydew-green text-welsh-green" : "bg-cloud-gray text-dim-grey"}`}>
                        {isOnline ? "Online" : "Offline"}
                      </span>
                    </div>

                    {/* Doctor specialization */}
                    <p className="w-full max-w-60 rounded bg-periwinkle-white px-1 py-0.5 font-lato text-base/[19px] text-byzantine-night-blue">
                      {doctor.specialty}
                    </p>

                    {/* Experience */}
                    <p className="px-1 py-0.5 font-lato text-base/[19px] text-dim-grey">
                      {doctor.experience} of experience
                    </p>

                    {/* Rating and reviews */}
                    <div className="flex items-center gap-3">
                      <img src={rateIcon} alt={`${doctor.rating} out of 5 stars`} className="h-6 w-[136px]" />
                      <span className={bodyText}>({doctor.reviews})</span>
                    </div>
                  </div>
                </div>

                {/* Location, language and fee */}
                <div className="mt-[7px] flex flex-col gap-3 border-t border-lilac-murmur pt-2">
                  <div className="flex flex-wrap gap-x-3 gap-y-1 font-lato text-sm/[17px] text-dark-prince">
                    {[[locationIcon, doctor.location], [languageIcon, doctor.language]].map(([icon, text]) => (
                      <span key={text} className="inline-flex items-center gap-1.5">
                        <img src={icon} alt="" className="h-5 w-5" />
                        {text}
                      </span>
                    ))}
                  </div>

                  {/* Appointment and consultation fee */}
                  <div className="flex flex-wrap justify-end gap-2 font-lato text-xs/[14px] text-royal-indigo sm:gap-5">
                    {doctor.nextAppointment && (
                      <span className={chip}>Available Appointment : {doctor.nextAppointment}</span>
                    )}
                    <span className={chip}>₹{doctor.fee} Consultation fee</span>
                  </div>
                </div>
              </article>
            </Section>

            {/* Doctor information */}
            <Section title="About Doctor">
              <WhiteBox>
                <Block title="Professional Summary"><p className={bodyText}>{doctor.about}</p></Block>
                <Block title="Areas of Expertise"><List items={doctor.expertise} /></Block>
                <Block title="Treatment Focus"><List items={doctor.treatmentFocus} /></Block>
              </WhiteBox>
            </Section>
          </div>

          {/* Right column */}
          <div className="flex min-w-0 flex-col gap-5 sm:gap-[30px]">

            {/* Doctor services */}
            <Section title="Services Offered">
              <WhiteBox>
                {doctor.services?.map((service) => (
                  <Block key={service.title} title={service.title}>
                    {service.description && <p className={bodyText}>{service.description}</p>}
                    {service.items && <List items={service.items} />}
                  </Block>
                ))}
              </WhiteBox>
            </Section>

            {/* Weekly availability */}
            <Section title="Available Days & Time Slots" big>
              <div className="flex flex-col gap-6 rounded-[14px] border border-bellflower-blue bg-white p-3.5 sm:gap-[27px]">
                {doctor.schedule?.map(({ day, time }) => (
                  <p key={day} className="font-poppins text-base text-black sm:text-lg/[27px]">{day}: {time}</p>
                ))}
              </div>
            </Section>
          </div>
        </div>

        {/* Patient ratings and feedback */}
        <div className="grid grid-cols-1 items-start gap-5 sm:gap-[30px] xl:grid-cols-[286px_minmax(0,1fr)]">
          <Section title="Patient Reviews">
            <div className="flex flex-col items-center gap-3 rounded-[14px] bg-white p-5">
              <p className="font-poppins text-6xl font-semibold text-black sm:text-[70px]/[105px]">{doctor.rating}</p>
              <img src={rateIcon} alt={`${doctor.rating} out of 5 stars`} className="h-auto w-full max-w-[80%] sm:max-w-[40%] xl:max-w-full" />
              <p className="font-lato text-base text-black sm:text-xl/6">({doctor.reviews} Reviewed)</p>
            </div>
          </Section>

          {/* Written patient feedback */}
          <Section title="Written Feedback">
            <div className="min-h-[162px] rounded-[10px] bg-white px-5 py-[22px] sm:px-9">
              <p className="font-poppins text-base text-dove-grey">{doctor.feedback}</p>
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
};
export default DoctorDetails;