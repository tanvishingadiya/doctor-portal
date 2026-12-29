
// -------------------------------------------------------- All Imports -------------------------------------------------------- //
import { useEffect, useState } from "react";
import { getMedicalHistoryDescription } from "../../../utils/patient/recordsUtils";

import backIcon from "../../../assets/icons/patient/back_button.svg";
import plusBlueIcon from "../../../assets/icons/patient/plus_blue.svg";

// Navigation categories and empty states for the medical history view.
const medicalHistoryTabs = [
  "Conditions",
  "Medications",
  "Allergies",
  "Immunizations",
  "Procedures",
  "Attachments",
];

const medicalHistoryData = {
  Conditions: [],
  Medications: [],
  Allergies: [],
  Immunizations: [],
  Procedures: [],
  Attachments: [],
};

// -------------------------------------------------------- Common Styles -------------------------------------------------------- //
// Common horizontal padding for medication table columns.
const medicationColumnClass =
  "px-[12px] sm:px-[14px] md:px-[24px] lg:px-[32px] xl:px-[38px]";

// -------------------------------------------------------- Medical History Component -------------------------------------------------------- //
const MedicalHistory = ({ onBack }) => {
  // Get the saved tab or use Conditions as the default tab.
  const [activeTab, setActiveTab] = useState(() => {
    const savedTab = sessionStorage.getItem("medicalHistoryActiveTab");
    return medicalHistoryTabs.includes(savedTab) ? savedTab : "Conditions";
  });

  // Check which medical history category is selected.
  const isAttachments = activeTab === "Attachments";
  const isMedications = activeTab === "Medications";

  // Get the records for the selected category.
  const currentData = medicalHistoryData[activeTab] ?? [];

  // Save the selected tab whenever it changes.
  useEffect(() => {
    sessionStorage.setItem("medicalHistoryActiveTab", activeTab);
  }, [activeTab]);

  return (
    <div className="min-h-full w-full min-w-0 bg-white px-[12px] md:px-[16px] xl:px-[20px] py-[20px] md:py-[24px] lg:py-[26px] xl:py-[30px]">
      <div className="flex w-full min-w-0 flex-col items-end">

        {/* Go back to the Records page. */}
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-[9px] border-0 bg-transparent px-[5px] font-lato font-normal text-[14px] md:text-[16px] xl:text-[18px] text-azul cursor-pointer hover:opacity-80 focus-visible:outline-2 focus-visible:outline-azul"
        >
          <img src={backIcon} alt="" className="block h-[24px] w-auto shrink-0 object-contain" />
          <span>Back</span>
        </button>

        {/* -------------------------------------------------------- Medical History Section -------------------------------------------------------- */}
        {/* Display medical history tabs and their records. */}
        <section className="w-full min-w-0 rounded-[16px] bg-cloud-break-3 px-[10px] py-[14px] md:py-[16px] xl:py-[20px]">

          {/* -------------------------------------------------------- Medical History Tabs -------------------------------------------------------- */}
          {/* Display all medical history categories. */}
          <div className="w-full overflow-x-auto bg-white px-[10px]">
            <div
              role="tablist"
              aria-label="Medical history categories"
              className="flex w-max min-w-full flex-nowrap items-stretch gap-1 py-2 xl:py-[20px] min-h-[55px] md:min-h-[64px] xl:min-h-[72px] min-[1800px]:min-h-[80px]"
            >
              {medicalHistoryTabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  id={`history-tab-${tab}`}
                  aria-controls="history-panel"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex min-w-0 flex-1 shrink-0 items-center justify-center min-h-[44px] rounded-[8px] border-0 px-[6px] text-center break-words font-poppins text-[14px] md:text-[16px] xl:text-[18px] cursor-pointer transition-colors outline-none focus-visible:ring-2 focus-visible:ring-cotton-blue focus-visible:ring-inset ${
                    activeTab === tab
                      ? "bg-chrome-white-e8f2fa font-normal text-cotton-blue"
                      : "bg-white font-medium text-gray-navy hover:bg-wash-me"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* -------------------------------------------------------- Medical History Content -------------------------------------------------------- */}
          {/* Display records based on the selected tab. */}
          <div
            role="tabpanel"
            id="history-panel"
            aria-labelledby={`history-tab-${activeTab}`}
            className="mt-[14px] md:mt-[16px] xl:mt-[20px] w-full min-w-0 rounded-[16px] bg-white min-h-[230px] md:min-h-[250px] xl:min-h-[270px] min-[1800px]:min-h-[290px] px-[10px] py-[14px] md:py-[16px] xl:py-[20px]"
          >
            {/* Display the selected category heading. */}
            <div className="mb-[14px] md:mb-[16px] xl:mb-[20px] flex min-h-[44px] flex-wrap items-start justify-between gap-3">
              <h2 className="font-poppins font-medium text-[15px] md:text-[17px] xl:text-[20px] leading-normal text-black">
                {activeTab}
              </h2>

              {/* Show Attach a file only on the Attachments tab. */}
              {isAttachments && (
                <span className="inline-flex items-center gap-1 shrink-0 rounded-[4px] font-lato text-[16px] md:text-[18px] lg:text-[20px] xl:text-[24px] text-azul">
                  <img
                    src={plusBlueIcon}
                    alt=""
                    className="h-[10px] w-[10px] md:h-[11px] md:w-[11px] lg:h-[12px] lg:w-[12px] xl:h-[14px] xl:w-[14px] shrink-0 object-contain"
                  />
                  Attach a file
                </span>
              )}
            </div>

            {/* -------------------------------------------------------- Attachments -------------------------------------------------------- */}
            {/* Display attachments or a message when no files are available. */}
            {isAttachments ? (
              <div className="flex min-h-[110px] md:min-h-[124px] xl:min-h-[144px] flex-col justify-center bg-white px-[14px] py-[10px]">
                {currentData.length === 0 ? (
                  <p className="text-center font-poppins text-[14px] md:text-[16px] xl:text-[20px] text-dim-grey">
                    None available
                  </p>
                ) : (
                  <ul className="w-full divide-y divide-child-of-light font-poppins text-[13px] md:text-[14px] xl:text-[16px] text-dim-grey">
                    {currentData.map((item, index) => (
                      <li key={item?.id ?? index} className="break-all py-[12px]">
                        {getMedicalHistoryDescription(item)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : isMedications ? (
              /* -------------------------------------------------------- Medications Table -------------------------------------------------------- */
              <div className="w-full bg-white py-[10px]">
                {/* Allow horizontal scrolling for the medications table. */}
                <div
                  role="region"
                  aria-label="Medications table"
                  tabIndex={0}
                  className="w-full min-w-0 overflow-x-auto overscroll-x-contain focus-visible:outline-2 focus-visible:outline-cotton-blue"
                >
                  <table className="w-max min-w-full table-auto border-collapse font-poppins">

                    {/* Display the medication table headings. */}
                    <thead className="h-[50px] md:h-[58px] xl:h-[68px] bg-pale-lilac text-left text-[14px] md:text-[16px] xl:text-[18px] text-liberty-blue">
                      <tr>
                        {["Description", "Amount", "Method", "Amount"].map((heading, index) => (
                          <th
                            key={index}
                            scope="col"
                            className={`${medicationColumnClass} whitespace-nowrap font-medium`}
                          >
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    {/* Display each medication record in a table row. */}
                    <tbody className="text-[14px] md:text-[16px] xl:text-[20px] text-dim-grey">
                      {currentData.map((item, index) => (
                        <tr
                          key={item?.id ?? index}
                          className="border-b border-child-of-light text-[13px] md:text-[14px] xl:text-[16px] last:border-b-0"
                        >
                          {/* Display the medication description. */}
                          <td className={`${medicationColumnClass} break-words py-[16px]`}>
                            {getMedicalHistoryDescription(item)}
                          </td>

                          {/* Display the medication amount. */}
                          <td className={`${medicationColumnClass} py-[16px]`}>
                            {item.amount ?? "—"}
                          </td>

                          {/* Display the medication method. */}
                          <td className={`${medicationColumnClass} py-[16px]`}>
                            {item.method ?? "—"}
                          </td>

                          {/* Display the additional amount. */}
                          <td className={`${medicationColumnClass} py-[16px]`}>
                            {item.additionalAmount ?? "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Show a message when no medication records exist. */}
                {currentData.length === 0 && (
                  <p className="flex min-h-[75px] md:min-h-[90px] xl:min-h-[108px] items-center justify-center px-[14px] py-[10px] text-center font-poppins text-[14px] md:text-[16px] xl:text-[20px] text-dim-grey">
                    None available
                  </p>
                )}
              </div>
            ) : (
              /* -------------------------------------------------------- Other Medical History Categories -------------------------------------------------------- */
              <div className="w-full overflow-hidden bg-white py-[10px]">

                {/* Display the Description column heading. */}
                <div className="flex h-[50px] md:h-[58px] xl:h-[68px] w-full items-center border-b border-child-of-light bg-pale-lilac px-[14px]">
                  <div className="flex h-full items-center px-[10px] md:px-[16px] xl:px-[24px]">
                    <h3 className="font-poppins font-medium text-[14px] md:text-[16px] xl:text-[18px] leading-normal text-liberty-blue">
                      Description
                    </h3>
                  </div>
                </div>

                {/* Display records or a message when the category is empty. */}
                {currentData.length === 0 ? (
                  <div className="flex min-h-[75px] md:min-h-[90px] xl:min-h-[108px] w-full items-center justify-center bg-white px-[14px] py-[10px]">
                    <p className="font-poppins font-normal text-[14px] md:text-[16px] xl:text-[20px] text-dim-grey">
                      None available
                    </p>
                  </div>
                ) : (
                  <div className="w-full bg-white">
                    {currentData.map((item, index) => (
                      <div
                        key={item?.id ?? index}
                        className="flex min-h-[70px] items-center border-b border-child-of-light px-[14px] md:px-[24px] lg:px-[32px] xl:px-[38px] py-[16px] last:border-b-0"
                      >
                        <p className="font-poppins font-normal text-[13px] md:text-[14px] xl:text-[16px] text-dim-grey">
                          {getMedicalHistoryDescription(item)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default MedicalHistory;
