
// -------------------------------------------------------- All Imports -------------------------------------------------------- //
import { useState } from "react";
import { Link } from "react-router-dom";

import leftArrowheadIcon from "../../../assets/icons/patient/left_arrowhead.svg";
import plusIcon from "../../../assets/icons/admin/plus_icon.svg";

import RecordsActions from "../../../components/patient/records/RecordsActions";
import SummaryCards from "../../../components/patient/records/SummaryCards";
import ConsultationCard from "../../../components/patient/records/ConsultationCard";
import PrescriptionCard from "../../../components/patient/records/PrescriptionCard";
import LabOrderCard from "../../../components/patient/records/LabOrderCard";
import MedicalReportCard from "../../../components/patient/records/MedicalReportCard";
import PaymentsTable from "../../../components/patient/records/PaymentsTable";
import MedicalHistory from "../../../components/patient/records/MedicalHistory";

import {
  consultationsData,
  prescriptionsData,
  labOrdersData,
  orderTrackingData,
  medicalReportsData,
  paymentsData,
} from "../../../data/patient/recordsData";

// Static navigation labels for the Patient Records page.
const recordsTabs = [
  "Consultations",
  "Prescriptions",
  "Lab Orders",
  "Reports",
  "Payments",
];

// Headings shown for each selected records category.
const recordsSectionTitles = {
  Consultations: "Consultation History",
  Prescriptions: "Prescriptions History",
  "Lab Orders": "Lab Orders",
  Reports: "Medical Reports",
  Payments: "Payments",
};

// -------------------------------------------------------- Shared Styles -------------------------------------------------------- //
// Common layout for displaying record cards.
const cardLayoutClass =
  "flex w-full min-w-0 flex-wrap gap-[14px] xl:gap-[20px]";

// Common responsive width for each record card.
const cardItemClass =
  "w-full min-w-0 xl:w-auto xl:basis-[48%] xl:max-w-[49%] xl:grow";

// -------------------------------------------------------- Order Tracking Component -------------------------------------------------------- //
// Display the progress of lab orders.
const OrderTracking = () => (
  <section
    aria-label="Order Tracking"
    className="mt-[14px] lg:mt-[20px] w-full min-w-0 rounded-[16px] bg-white px-[10px] py-[14px] lg:py-[20px]"
  >
    <h3 className="font-poppins font-medium text-[16px] xl:text-[20px] leading-[1.5] text-black">
      Order Tracking
    </h3>

    {/* Display all order tracking steps from the data file. */}
    <ol className="mt-[20px] flex flex-col gap-[12px] lg:gap-[20px]">
      {orderTrackingData.map((step, index) => (
        <li
          key={step.id}
          className="relative flex min-h-[43px] lg:min-h-[53px] items-start gap-[14px] lg:gap-[26px]"
        >
          {/* Display the connecting line and status circle. */}
          <div
            aria-hidden="true"
            className="relative w-[clamp(8px,0.6vw,11px)] shrink-0 self-stretch"
          >
            {/* Hide the connecting line after the last step. */}
            {index !== orderTrackingData.length - 1 && (
              <span
                className={`absolute left-[5px] top-[11px] bottom-[-20px] w-px ${
                  index < 3 ? "bg-apple-green" : "bg-black"
                }`}
              />
            )}

            {/* Show a green circle for completed steps. */}
            <span
              className={`relative z-10 block h-[11px] w-[clamp(8px,0.6vw,11px)] rounded-full border ${
                step.completed
                  ? "border-white bg-apple-green"
                  : "border-black bg-white"
              }`}
            />
          </div>

          {/* Display the tracking step title and date. */}
          <div className="min-w-0">
            <h4 className="font-poppins font-medium text-[16px] sm:text-[18px] lg:text-[20px] xl:text-[24px] leading-[1.5] text-black">
              {step.title}
            </h4>

            <p className="-mt-[2px] xl:-mt-[7px] font-lato font-normal text-[12px] sm:text-[14px] lg:text-[16px] xl:text-[20px] leading-[1.2] text-dim-grey">
              {step.date}
            </p>
          </div>
        </li>
      ))}
    </ol>
  </section>
);

// -------------------------------------------------------- Records Component -------------------------------------------------------- //
const Records = () => {
  // -------------------------------------------------------- All States -------------------------------------------------------- //
  // Track the currently selected records tab.
  const [activeTab, setActiveTab] = useState("Consultations");

  // Track whether the Medical History page is open.
  const [showMedicalHistory, setShowMedicalHistory] = useState(false);

  // -------------------------------------------------------- Records Configuration -------------------------------------------------------- //
  // Get the data based on the selected tab.
  const activeData =
    activeTab === "Consultations" ? consultationsData :
    activeTab === "Prescriptions" ? prescriptionsData :
    activeTab === "Lab Orders" ? labOrdersData :
    activeTab === "Reports" ? medicalReportsData :
    paymentsData;

  // Get the card component based on the selected tab.
  const Card =
    activeTab === "Consultations" ? ConsultationCard :
    activeTab === "Prescriptions" ? PrescriptionCard :
    activeTab === "Lab Orders" ? LabOrderCard :
    MedicalReportCard;

  // -------------------------------------------------------- Medical History View -------------------------------------------------------- //
  // Show Medical History instead of the Records page when selected.
  if (showMedicalHistory) {
    return (
      <MedicalHistory
        onBack={() => setShowMedicalHistory(false)}
      />
    );
  }

  return (
    <div className="min-h-full w-full min-w-0 bg-white px-[20px] py-[30px] max-[1024px]:px-[14px] max-[1024px]:py-[20px]">
      <div className="@container/records mx-auto flex w-full min-w-0 flex-col">

        {/* -------------------------------------------------------- Records Actions -------------------------------------------------------- */}
        {/* Display record actions and open Medical History when selected. */}
        <RecordsActions
          onMedicalHistory={() => setShowMedicalHistory(true)}
        />

        {/* -------------------------------------------------------- Summary Cards -------------------------------------------------------- */}
        {/* Display the patient records summary cards. */}
        <div className="mt-[30px] max-[1024px]:mt-[20px]">
          <SummaryCards />
        </div>

        {/* -------------------------------------------------------- Records Section -------------------------------------------------------- */}
        {/* Display the records tabs and selected records. */}
        <section
          className="mt-[30px] w-full min-w-0 rounded-[16px] bg-cloud-break-3 px-[10px] py-[20px] max-[1024px]:mt-[20px] max-[1024px]:py-[14px]"
        >

          {/* -------------------------------------------------------- Records Navigation -------------------------------------------------------- */}
          {/* Display tabs for switching between record categories. */}
          <div className="w-full bg-white px-[10px]">
            <div
              role="tablist"
              aria-label="Records categories"
              className="grid w-full grid-cols-2 gap-x-[8px] gap-y-[4px] py-[8px] xl:py-[20px] @min-[760px]/records:flex @min-[760px]/records:min-h-[80px] @min-[760px]/records:flex-nowrap @min-[760px]/records:items-center @min-[760px]/records:gap-[4px]"
            >
              {recordsTabs.map((tab, index) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  id={`records-tab-${tab.replaceAll(" ", "-")}`}
                  aria-controls="records-panel"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex h-[44px] w-full min-w-0 items-center justify-center whitespace-nowrap rounded-[8px] border-0 px-[6px] font-poppins text-[14px] leading-[1.5] cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-cotton-blue focus-visible:outline-offset-[-2px] @min-[760px]/records:h-[44px] @min-[760px]/records:w-auto @min-[760px]/records:flex-1 xl:h-[51px] xl:px-[12px] xl:text-[18px] ${
                    index === recordsTabs.length - 1
                      ? "col-span-2 w-1/2 justify-self-center @min-[760px]/records:col-span-1 @min-[760px]/records:w-auto @min-[760px]/records:justify-self-auto"
                      : ""
                  } ${
                    activeTab === tab
                      ? "bg-chrome-white-e8f2fa font-normal text-cotton-blue"
                      : `bg-white text-gray-navy ${
                          ["Prescriptions", "Lab Orders"].includes(tab)
                            ? "font-medium"
                            : "font-normal"
                        }`
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* -------------------------------------------------------- Selected Records Content -------------------------------------------------------- */}
          {/* Display content based on the selected tab. */}
          <div
            id="records-panel"
            role="tabpanel"
            aria-labelledby={`records-tab-${activeTab.replaceAll(" ", "-")}`}
            className="mt-[14px] xl:mt-[20px] w-full min-w-0 rounded-[16px] bg-white px-[10px] py-[14px] xl:py-[20px]"
          >
            {/* Display the selected category title. */}
            <div className="mb-[14px] xl:mb-[20px] flex w-full min-w-0 min-h-[34px] flex-wrap items-center justify-between gap-[12px]">
              <h2 className="min-w-0 font-poppins font-medium text-[15px] xl:text-[20px] leading-[1.5] text-black">
                {recordsSectionTitles[activeTab]}
              </h2>

              {/* Show View all on every tab except Reports. */}
              {activeTab !== "Reports" && (
                <button
                  type="button"
                  className="inline-flex shrink-0 items-center gap-[4px] pr-[8px] sm:pr-[12px] lg:pr-[24px] 2xl:pr-[36px] font-lato font-semibold text-[14px] sm:text-[16px] xl:text-[18px] leading-[1.2] text-azul cursor-pointer"
                >
                  View all

                  <img
                    src={leftArrowheadIcon}
                    alt=""
                    className="h-[14px] w-[14px] sm:h-[16px] sm:w-[16px] xl:h-[18px] xl:w-[18px] shrink-0 object-contain"
                  />
                </button>
              )}

              {/* -------------------------------------------------------- Add Report Navigation -------------------------------------------------------- */}
              {/* Show the Add Report link only on the Reports tab. */}
              {activeTab === "Reports" && (
                <Link
                  to="/patient/records/upload-report"
                  state={{ from: "/patient/records" }}
                  className="inline-flex shrink-0 items-center justify-center gap-[8px] whitespace-nowrap h-[46px] sm:h-[50px] lg:h-[56px] xl:h-[64px] rounded-[10px] sm:rounded-[12px] xl:rounded-[14px] border border-bellflower-blue bg-biloxi-blue px-[12px] sm:px-[14px] lg:px-[18px] xl:px-[20px] font-poppins font-normal text-[14px] sm:text-[16px] lg:text-[18px] xl:text-[22px] leading-[1.5] text-white cursor-pointer hover:bg-bahama-blue"
                >
                  <img
                    src={plusIcon}
                    alt=""
                    className="h-[16px] w-[16px] sm:h-[18px] sm:w-[18px] xl:h-[20px] xl:w-[20px] shrink-0 object-contain"
                  />

                  <span>Add Report</span>
                </Link>
              )}
            </div>

            {/* -------------------------------------------------------- Record Cards and Payments -------------------------------------------------------- */}
            {/* Display the Payments table or cards for the selected category. */}
            {activeTab === "Payments" ? (
              <PaymentsTable payments={activeData} />
            ) : (
              <div
                className={`${cardLayoutClass} ${
                  activeTab === "Reports" ? "md:gap-[16px]" : ""
                }`}
              >
                {/* Display each record using its matching card component. */}
                {activeData.map((record) => (
                  <div key={record.id} className={cardItemClass}>
                    <Card record={record} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Show order tracking only on the Lab Orders tab. */}
          {activeTab === "Lab Orders" && <OrderTracking />}
        </section>
      </div>
    </div>
  );
};

export default Records;
