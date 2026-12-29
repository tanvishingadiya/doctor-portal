import { useNavigate } from "react-router-dom";
import viewAllArrow from "../../../assets/icons/patient/blue_view_right.svg";
import prescriptionIcon from "../../../assets/icons/patient/prescriptions.svg";
import reminderIcon from "../../../assets/icons/patient/medication_reminder.svg";
import healthyLifeIcon from "../../../assets/icons/patient/healthy_life.svg";
import vitalsIcon from "../../../assets/icons/patient/vitals.svg";
import insuranceIcon from "../../../assets/icons/patient/insurance.svg";
import heartStatIcon from "../../../assets/icons/patient/heart_like_grey.svg";
import bellStatIcon from "../../../assets/icons/patient/bell.svg";
import commentStatIcon from "../../../assets/icons/patient/comment_icon.svg";
import retryStatIcon from "../../../assets/icons/patient/reschedule_icon.svg";


// "id" matches the counts object in the dummy data (reminder.counts)
const reminderStats = [
  { id: "likes", icon: heartStatIcon },
  { id: "alerts", icon: bellStatIcon },
  { id: "comments", icon: commentStatIcon },
  { id: "repeats", icon: retryStatIcon },
];

// The 3 vital rows are fixed: label and colours are written here.
// "id" matches the vitals object in the dummy data
const vitalRows = [
  {
    id: "heartRate",
    label: "Heart Rate",
    valueClass: "text-red", 
    barClass: "bg-salmon-pink", 
  },
  {
    id: "bloodPressure",
    label: "Blood Pressure",
    valueClass: "text-abyssal-blue",
    barClass: "bg-apocyan",
  },
  {
    id: "bloodSugar",
    label: "Blood Sugar",
    valueClass: "text-status-bronze", 
    barClass: "bg-spiced-nectarine",
  },
];

// Reusable white card: icon on the left, content on the right 
const InfoCard = ({ icon, children }) => (
  // White card
  <div className="flex w-full min-w-0 items-start gap-[12px] rounded-[14px] border border-pale-phthalo-blue bg-white p-[14px]">
    {/* Card icon */}
    <img src={icon} alt="" className="h-[36px] w-[36px] shrink-0" />
    <div className="flex min-w-0 flex-1 flex-col gap-[10px]">{children}</div>
  </div>
);

// Card title style
const CardTitle = ({ children }) => (
  <h3 className="font-Poppins text-[20px] font-bold leading-[30px] text-blackberry-black @max-[700px]/dashboard:text-[16px] @max-[700px]/dashboard:leading-[24px]">
    {children}
  </h3>
);

// Grey sub text style
const CardSubText = ({ children }) => (
  <p className="font-Poppins text-[16px] font-normal leading-[24px] text-dark-prince @max-[700px]/dashboard:text-[14px] @max-[700px]/dashboard:leading-[21px]">
    {children}
  </p>
);

// Props (from dummy data): only the values that change.
const HealthMedication = ({
  prescriptionStatus,
  reminder,
  healthyLife,
  vitals,
  activity,
}) => {
  const navigate = useNavigate();

  return (
    // Outer card
    <section className="flex w-full min-w-0 flex-col gap-[20px] rounded-[16px] bg-cloud-break p-[20px]">
      {/*  Header: heading left, "View all >" right (both fixed text)*/}
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <h2 className="font-Poppins text-[20px] font-bold leading-[30px] text-black">
          Health & Medication
        </h2>

        <button
          type="button"
          className="flex items-center gap-[4px]"
          onClick={() => navigate("/patient/my-health")}
        >
          <span className="font-Lato text-[20px] font-semibold leading-[24px] text-azul @max-[700px]/dashboard:text-[16px] @max-[700px]/dashboard:leading-[20px]">
            View all
          </span>
          <img src={viewAllArrow} alt="" className="h-[20px] w-[17px]" />
        </button>
      </div>

      {/*  Card 1: Prescriptions */}
      <InfoCard icon={prescriptionIcon}>
        {/* Title on the left, green dot + status on the right */}
        <div className="flex flex-wrap items-start justify-between gap-[12px]">
          <CardTitle>Prescriptions</CardTitle>
          <div className="flex items-center gap-[12px]">
            {/* Green status dot */}
            <span className="h-[14px] w-[14px] rounded-full bg-welsh-green" />
            {/* Status text: dynamic */}
            <span className="font-Poppins text-[16px] font-normal leading-[24px] text-dim-grey">
              {prescriptionStatus}
            </span>
          </div>
        </div>
        {/* Description: fixed text */}
        <CardSubText>Recent medications & dosage details</CardSubText>
      </InfoCard>

      {/*  Card 2: Medication Reminder */}
      <InfoCard icon={reminderIcon}>
        <CardTitle>Medication Reminder</CardTitle>
        {/* Medicine and time: dynamic */}
        <CardSubText>{reminder.detail}</CardSubText>

        {/* Small icon + count row, aligned to the right (gap 12px) */}
        <div className="flex items-center justify-end gap-[40px]">
          {reminderStats.map((stat) => (
            <div key={stat.id} className="flex items-center gap-[8px]">
              <img src={stat.icon} alt={stat.id} className="h-[18px] w-[18px]" />
              {/* Count is dynamic (found by id in the dummy data) */}
              <span className="font-Lato text-[14px] font-normal leading-[17px] text-dim-grey">
                {reminder.counts[stat.id]}
              </span>
            </div>
          ))}
        </div>
      </InfoCard>

      {/*  Card 3: Healthy Life (steps progress bar) */}
      <InfoCard icon={healthyLifeIcon}>
        <CardTitle>Healthy Life</CardTitle>

        <div className="flex flex-col items-end gap-[4px]">
          {/* Steps text: dynamic */}
          <span className="font-Poppins text-[12px] font-normal leading-[18px] text-royal-indigo">
            {healthyLife.steps}
          </span>
          {/* Grey track */}
          <div className="h-[8px] w-full rounded-[50px] bg-lilac-murmur">
            {/* Filled part: width comes from the percent number in dummy data */}
            <div
              className="h-full rounded-[50px] bg-byzantine-night-blue"
              style={{ width: `${healthyLife.percent}%` }}
            />
          </div>
        </div>

        {/* "Calories burned:" is fixed, the number is dynamic */}
        <CardSubText>Calories burned: {healthyLife.calories}</CardSubText>
      </InfoCard>

      {/*  Card 4: Vitals  */}
      <InfoCard icon={vitalsIcon}>
        <CardTitle>Vitals</CardTitle>

        {vitalRows.map((row) => (
          // Row
          <div
            key={row.id}
            className="flex items-center gap-[16px] @min-[701px]/dashboard:gap-[36px]"
          >
            {/* Label: fixed text */}
            <span className="w-[88px] shrink-0 font-Poppins text-[12px] font-normal leading-[18px] text-dark-prince">
              {row.label}
            </span>

            {/* Right side: value text above, bar below */}
            <div className="flex flex-1 flex-col items-end gap-[4px]">
              {/* Value: dynamic text, fixed colour */}
              <span
                className={`font-Poppins text-[12px] font-normal leading-[18px] ${row.valueClass}`}
              >
                {vitals[row.id].value}
              </span>
              <div className="h-[8px] w-full rounded-[50px] bg-lilac-murmur">
                {/* Filled part: fixed colour, width from dummy data */}
                <div
                  className={`h-full rounded-[50px] ${row.barClass}`}
                  style={{ width: `${vitals[row.id].percent}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </InfoCard>

      {/* Card 5: Activity Summary  */}
      <InfoCard icon={insuranceIcon}>
        <CardTitle>Activity Summary</CardTitle>
        {/* Plan name: dynamic */}
        <p className="font-Poppins text-[16px] font-normal leading-[24px] text-royal-indigo">
          {activity.plan}
        </p>
        {/* Two lines: labels are fixed, date and amount are dynamic */}
        <div className="flex flex-col">
          <p className="font-Poppins text-[12px] font-normal leading-[18px] text-dark-prince">
            Covered until: {activity.coveredUntil}
          </p>
          <p className="font-Poppins text-[12px] font-normal leading-[18px] text-dark-prince">
            Coverage: {activity.coverage}
          </p>
        </div>
      </InfoCard>
    </section>
  );
};

export default HealthMedication;