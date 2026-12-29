// ---------------------------------All imports-------------------------------------//
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BackButton } from '../../../components/patient/community/CommunityUI';
import Button from '../../../components/common/Button';
import RespiratoryRateChart from '../../../components/patient/preference/RespiratoryRateChart';
import respiratoryRateIcon from '../../../assets/icons/patient/lung_icon.svg';
import editIcon from '../../../assets/icons/patient/green_edit_icon.svg';
import removeIcon from '../../../assets/icons/patient/red_remove_icon.svg';
import ViewAll from '../../../assets/icons/patient/blue_view_right.svg';
import downArrowIcon from '../../../assets/icons/patient/down_arrow_icon.svg';

// Initial respiratory rate history entries
const initialRespiratoryEntries = [
  {
    id: 1,
    rate: '16 breaths/min',
    date: '30 Mar',
    source: 'Synced from Device',
  },
  {
    id: 2,
    rate: '15 breaths/min',
    date: '29 Mar',
    source: 'Added Manually',
  },
];

// Page component for viewing, trending, and logging respiratory rate entries
const RespiratoryRate = () => {
  // Used for back navigation
  const navigate = useNavigate();

  // Ref for scrolling to the add-entry form not in figma but i have added it for better UX
  const addEntrySectionRef = useRef(null);

  // Controls visibility of the inline Add Respiratory Rate form
  const [addEntryOpen, setAddEntryOpen] = useState(false);

  // Opens the inline Add Respiratory Rate form and scrolls it into view
  const openAddEntry = () => {
    setAddEntryOpen(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        addEntrySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  };

  // Limits the visible history list to the two most recent entries
  const shownEntries = initialRespiratoryEntries.slice(0, 2);

  return (
    <main className="w-full py-[10px] 1024:py-[20px]">
      {/* Back navigation header */}
      <div className="flex w-full justify-end px-[10px] 1024:px-[20px] pb-[12px]">
        <BackButton
          label="Back"
          onClick={() => navigate(-1)}
        />
      </div>

      {/* Main content stack */}
      <div className="flex w-full flex-col items-center gap-[24px]">
        {/* Hero summary card */}
        <div className="flex w-full justify-center px-[10px]">
          <section className="flex w-full max-w-[674px] flex-col items-center gap-[10px] rounded-[10px] bg-cloud-break-3 px-[20px] py-[24px] 768:px-[65px] 768:py-[39px] text-center shadow-support-card">
            <h1 className="font-lato text-[clamp(20px,2.5vw,26px)] font-semibold text-black">
              Respiratory Rate
            </h1>
            <img
              src={respiratoryRateIcon}
              alt=""
              aria-hidden="true"
              className="w-[14%] 640:w-[10%] 1024:w-[9%] aspect-square shrink-0 object-contain"
            />
            <p className="font-lato text-[clamp(18px,2.2vw,24px)] font-medium text-dim-grey">
              16 breaths/min
            </p>
            <p className="text-center font-inter text-[clamp(14px,1.6vw,18px)] font-normal text-liberty-green">
              Synced from Device
            </p>
            <div className="flex w-full 640:w-[80%] flex-wrap justify-center gap-[12px] pt-[30px]">
              <Button
                shine
                type="button"
                onClick={openAddEntry}
                className="flex-1 rounded-[15px] bg-biloxi-blue px-[24px] py-[10px] text-center font-lato text-[clamp(15px,1.8vw,20px)] font-normal text-white"
              >
                + Add Entry
              </Button>
              <span className="flex flex-1 items-center justify-center rounded-[15px] border border-biloxi-blue bg-cloud-break-3 px-[20px] py-[15px] text-center font-lato text-[clamp(15px,1.8vw,20px)] font-normal text-biloxi-blue">
                View History
              </span>
            </div>
          </section>
        </div>

        {/* Info banner */}
        <div className="w-full px-[10px] 768:px-[40px] 1280:px-[138px]">
          <aside className="flex w-full flex-col gap-[10px] rounded-[10px] border border-bilious-brown bg-toasted-marshmallow-fluff px-[20px] py-[17px] 768:px-[67px]">
            <h2 className="font-poppins text-[clamp(15px,1.7vw,18px)] font-medium text-bilious-brown">
              About Respiratory Rate
            </h2>
            <p className="font-poppins text-[clamp(13px,1.5vw,16px)] font-normal text-black leading-relaxed">
              Your breathing rate is within the normal range. Keep maintaining healthy activity levels.
            </p>
          </aside>
        </div>

        {/* Trend chart section */}
        <div className="w-full px-[10px] 768:px-[36px] 1280:px-[73px]">
          <section className="flex w-full flex-col gap-[30px] rounded-[10px] bg-cloud-break-3 px-[20px] py-[39px] shadow-support-card 640:rounded-[14px] 768:px-[65px]">
            <h2 className="font-poppins text-[clamp(16px,1.8vw,20px)] font-medium text-black">
              Trend
            </h2>
            <RespiratoryRateChart />
          </section>
        </div>

        {/* History section */}
        <div className="w-full px-[10px] 768:px-[36px] 1280:px-[73px]">
          <section className="flex w-full flex-col gap-[30px] rounded-[10px] bg-white px-[20px] py-[39px] shadow-support-card 640:rounded-[14px] 768:px-[65px]">
            <div className="flex w-full items-center justify-between gap-[16px]">
              <h2 className="font-poppins text-[clamp(16px,1.8vw,20px)] font-medium text-black">
                History
              </h2>
              <button
                type="button"
                className="flex shrink-0 cursor-pointer items-center gap-[4px] whitespace-nowrap font-lato text-[clamp(14px,1.5vw,16px)] font-semibold text-azul"
              >
                View all
                <img
                  src={ViewAll}
                  alt=""
                  aria-hidden="true"
                  className="w-[18%] aspect-square shrink-0 object-contain"
                />
              </button>
            </div>

            <div className="flex w-full flex-col gap-[10px]">
              {shownEntries.map((entry) => (
                <article
                  key={entry.id}
                  className="flex w-full flex-wrap items-center justify-between gap-[10px] rounded-[14px] border border-rainy-grey bg-white px-[21px] py-[15px]"
                >
                  <div className="flex flex-1 flex-col gap-[10px]">
                    <span className="font-poppins text-[clamp(15px,1.8vw,20px)] font-normal text-tangerine-orange">
                      {entry.rate}
                    </span>
                    <div className="flex flex-wrap items-center gap-[10px] font-poppins text-[clamp(14px,1.6vw,18px)] font-normal text-dim-grey">
                      <span>{entry.date}</span>
                      <span
                        className={
                          entry.source === 'Added Manually'
                            ? 'text-vivid-purple'
                            : 'text-liberty-green'
                        }
                      >
                        {entry.source}
                      </span>
                    </div>
                  </div>

                  {/* Static Edit Details and Remove labels for manual entries */}
                  {entry.source === 'Added Manually' && (
                    <div className="flex items-center gap-[12px] pt-[4px] 640:pt-0 select-none">
                      <span className="inline-flex items-center gap-[6px] font-lato text-[clamp(12px,1.3vw,14px)] font-normal text-liberty-green">
                        <img
                          src={editIcon}
                          alt=""
                          aria-hidden="true"
                          className="w-[16%] aspect-square shrink-0 object-contain"
                        />
                        Edit Details
                      </span>
                      <span className="inline-flex items-center gap-[6px] font-lato text-[clamp(12px,1.3vw,14px)] font-normal text-whero-red">
                        <img
                          src={removeIcon}
                          alt=""
                          aria-hidden="true"
                          className="w-[18%] aspect-square shrink-0 object-contain"
                        />
                        Remove
                      </span>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        </div>

        {/* Inline add entry form */}
        {addEntryOpen && (
          <div className="w-full px-[10px]">
            <section
              ref={addEntrySectionRef}
              aria-label="Add Respiratory Rate"
              className="flex w-full flex-col gap-[clamp(10px,1.4vw,16px)] rounded-[12px] bg-cloud-break-3 p-[clamp(8px,1.2vw,12px)]"
            >
              <h2 className="font-poppins text-[clamp(16px,2vw,20px)] font-medium text-black">
                Add Respiratory Rate
              </h2>
              <div className="flex w-full flex-col gap-[clamp(18px,2.5vw,28px)] rounded-[12px] bg-white px-[clamp(14px,4vw,40px)] py-[clamp(14px,2vw,22px)]">
                <div className="grid w-full grid-cols-1 gap-[clamp(14px,2vw,20px)] 640:grid-cols-2">
                  <label className="flex w-full flex-col gap-[6px] font-poppins text-[clamp(15px,1.8vw,18px)] font-normal text-black">
                    Value input
                    <input
                      type="text"
                      placeholder="Value input"
                      className="w-full rounded-[8px] border border-rainy-grey px-[12px] py-[10px] font-lato text-[clamp(14px,1.5vw,16px)] font-normal text-dim-grey outline-none placeholder:text-dim-grey"
                    />
                  </label>
                  <label className="flex w-full flex-col gap-[6px] font-poppins text-[clamp(15px,1.8vw,18px)] font-normal text-black">
                    Date
                    <div className="flex w-full overflow-hidden rounded-[8px] border border-rainy-grey">
                      <input
                        type="text"
                        placeholder="Select date"
                        className="flex-1 px-[12px] py-[10px] font-lato text-[clamp(14px,1.5vw,16px)] font-normal text-dim-grey outline-none placeholder:text-dim-grey"
                      />
                      <span
                        aria-hidden="true"
                        className="flex w-[12%] items-center justify-center border-l border-rainy-grey"
                      >
                        <img
                          src={downArrowIcon}
                          alt=""
                          aria-hidden="true"
                          className="w-[14px] aspect-square object-contain"
                        />
                      </span>
                    </div>
                  </label>
                </div>
                <div className="flex w-full flex-wrap justify-center gap-[clamp(10px,1.5vw,12px)]">
                  <Button
                    shine
                    type="button"
                    className="w-[40%] 640:w-[22%] 1024:w-[16%] rounded-[15px] bg-biloxi-blue px-[20px] py-[12px] font-lato text-[clamp(15px,1.8vw,20px)] font-normal text-white"
                  >
                    Save
                  </Button>
                  <button
                    type="button"
                    onClick={() => setAddEntryOpen(false)}
                    className="w-[40%] 640:w-[22%] 1024:w-[16%] rounded-[15px] border border-biloxi-blue bg-white px-[20px] py-[12px] font-lato text-[clamp(15px,1.8vw,20px)] font-normal text-biloxi-blue cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
};

export default RespiratoryRate;
