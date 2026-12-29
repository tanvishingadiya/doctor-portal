/* Prescription tab */
import { useEffect, useState } from "react";
import doctorPriyaImage from "../../../../assets/images/doctor/standard_doctor_avatar.png";
import viewIcon from "../../../../assets/icons/patient/view_icon.svg";
import downloadIcon from "../../../../assets/icons/patient/download_icon.svg";
import sendIcon from "../../../../assets/icons/patient/sendicon_purple.svg";

import OrderCard from "./OrderCard";
import ShareOptionsButton from "./ShareOptionsButton";
import {
  formatDisplayDate,
  getPrescriptions,
} from "../../../../services/patient/appointmentservice";

const PrescriptionTab = ({ appointmentId }) => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const rows = await getPrescriptions(appointmentId);
        if (active) setPrescriptions(rows);
      } finally {
        if (active) setLoading(false);
      }
    };
    if (appointmentId) load();
    return () => {
      active = false;
    };
  }, [appointmentId]);

  const latest = prescriptions[0];
  const medications = Array.isArray(latest?.medications)
    ? latest.medications
    : [];

  return (
    <section className="flex min-w-0 flex-col gap-[17px] rounded-2xl bg-cloud-break px-[10px] py-5">
      <h3 className="font-poppins text-[20px] font-medium leading-[30px] text-noble-black">
        Prescription
      </h3>

      {loading ? (
        <div className="rounded-[10px] border border-lilac-murmur bg-white px-4 py-6 text-center font-poppins text-sm text-dim-grey">
          Loading prescription...
        </div>
      ) : !latest ? (
        <div className="rounded-[10px] border border-lilac-murmur bg-white px-4 py-6 text-center font-poppins text-sm text-dim-grey">
          No prescription has been generated for this appointment yet.
        </div>
      ) : (
        <>
          <div className="w-full min-w-0 max-w-[732px] rounded-[10px] border border-lilac-murmur bg-white p-[14px]">
            <div className="flex items-center gap-3 sm:gap-6">
              <img
                src={doctorPriyaImage}
                alt=""
                className="h-[50px] w-[50px] shrink-0 rounded-full object-cover sm:h-[66px] sm:w-[66px]"
              />

              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center justify-between gap-x-7 gap-y-1 px-1.5">
                  <p className="truncate font-poppins text-[16px] font-medium leading-6 text-black sm:text-[18px] sm:leading-[27px]">
                    {latest.prescribed_by}
                  </p>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-toxic-latte px-[10px] py-[6px] font-lato text-[12px] leading-[14px] text-welsh-green">
                    {latest.status}
                  </span>
                </div>

                <span className="inline-flex w-fit max-w-full items-center justify-center rounded-[4px] bg-periwinkle-white px-2 py-[2px] font-lato text-[14px] leading-[19px] text-byzantine-night-blue sm:min-w-[240px] sm:px-1 sm:text-[16px]">
                  {latest.specialty}
                </span>

                <span className="px-2 py-[2px] font-lato text-[14px] leading-[19px] text-dim-grey sm:px-1 sm:text-[16px]">
                  {formatDisplayDate(latest.prescribed_date)}
                </span>
              </div>
            </div>
          </div>

          <h3 className="mt-2 font-poppins text-[20px] font-medium leading-[30px] text-noble-black">
            Medications
          </h3>

          <div className="flex min-w-0 flex-col gap-[14px]">
            {medications.map((med, idx) => (
              <OrderCard
                key={`${med.name}-${idx}`}
                title={med.name}
                titleClass="text-carona"
                details={[
                  `Dosage: ${med.dosage}`,
                  `Frequency: ${med.frequency}`,
                  `Duration: ${med.duration}`,
                  `Timing: ${med.timing}`,
                ]}
                footer={med.instruction}
                footerClass="text-royal-blue"
              >
                <button
                  type="button"
                  className="inline-flex items-center gap-[10px] whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[14px] leading-[17px] text-royal-blue hover:opacity-70"
                >
                  <img src={viewIcon} alt="" aria-hidden="true" className="h-5 w-5 shrink-0" />
                  View Full Prescription
                </button>

                <button
                  type="button"
                  className="inline-flex items-center gap-[10px] whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[14px] leading-[17px] text-cool-gray hover:opacity-70"
                >
                  <img src={downloadIcon} alt="" aria-hidden="true" className="h-5 w-5 shrink-0" />
                  Download PDF
                </button>

                <ShareOptionsButton className="inline-flex items-center gap-[6px] whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[14px] leading-[17px] text-liberty-green hover:opacity-70" />

                <button
                  type="button"
                  className="inline-flex items-center gap-[10px] whitespace-nowrap rounded-[4px] px-[2px] py-[6px] font-lato text-[14px] leading-[17px] text-vivid-purple hover:opacity-70"
                >
                  <img src={sendIcon} alt="" aria-hidden="true" className="h-5 w-5 shrink-0" />
                  Send to Pharmacy
                </button>
              </OrderCard>
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default PrescriptionTab;
