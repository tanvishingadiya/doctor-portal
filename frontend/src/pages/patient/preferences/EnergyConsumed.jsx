// ---------------------------------All imports-------------------------------------//
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BackButton } from '../../../components/patient/community/CommunityUI';
import Button from '../../../components/common/Button';
import energyIcon from '../../../assets/icons/patient/active_energy.svg';
import ViewAll from '../../../assets/icons/patient/blue_view_right.svg';
import downArrowIcon from '../../../assets/icons/patient/down_arrow_icon.svg';

// Static meal history entries displayed in the History grid
const meals = [
  { name: 'Breakfast', calories: '400 kcal' },
  { name: 'Breakfast', calories: '400 kcal' },
  { name: 'Breakfast', calories: '400 kcal' },
  { name: 'Breakfast', calories: '400 kcal' },
];

// Page component for viewing daily calorie intake, goal progress, and meal history
const EnergyConsumed = () => {
  // Used for back navigation
  const navigate = useNavigate();

  // Controls visibility of the inline Add Food form
  const [showAddFood, setShowAddFood] = useState(false);

  // // Ref for scrolling to the add-entry form not in figma but i have added it for better UX
  const addFoodSectionRef = useRef(null);

  // Opens the inline Add Food form and scrolls it smoothly into view
  const openAddFood = () => {
    setShowAddFood(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        addFoodSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  };

  return (
    <main className="w-full p-[clamp(10px,2vw,20px)] 1024:p-[clamp(20px,2.5vw,30px)]">
      {/* Back navigation header */}
      <div className="flex w-full justify-end pb-[12px]">
        <BackButton
          label="Back"
          onClick={() => navigate(-1)}
        />
      </div>

      {/* Main content stack */}
      <div className="flex w-full flex-col items-center gap-[clamp(30px,5vw,64px)]">
        {/* Energy summary card */}
        <section className="flex w-full 768:w-[65%] 1024:w-[50%] flex-col items-center gap-[clamp(12px,1.8vw,20px)] rounded-[12px] bg-cloud-break px-[clamp(18px,4vw,40px)] py-[clamp(22px,4vw,36px)] text-center shadow-sm">
          <h1 className="font-poppins text-[clamp(18px,2vw,24px)] font-medium text-black">
            Energy Consumed
          </h1>
          <img
            src={energyIcon}
            alt="Energy"
            className="w-[14%] 640:w-[11%] 1024:w-[10%] aspect-square shrink-0 object-contain"
          />
          <p className="font-poppins text-[clamp(18px,2vw,22px)] text-funky-gray">
            1800 kcal
          </p>
          <p className="font-poppins text-[clamp(14px,1.5vw,16px)] text-biloxi-blue">
            Goal: 2000 kcal
          </p>
          <div className="flex w-full flex-col justify-center gap-[12px] pt-[4px] 420:flex-row">
            <Button
              shine
              type="button"
              onClick={openAddFood}
              className="rounded-[15px] bg-biloxi-blue px-[clamp(24px,3vw,48px)] py-[12px] font-lato text-[clamp(15px,1.8vw,20px)] font-normal text-white"
            >
              + Add Entry
            </Button>
            <a
              href="#history"
              className="flex items-center justify-center rounded-[12px] border border-biloxi-blue px-[clamp(24px,3vw,48px)] py-[12px] font-poppins text-[clamp(14px,1.5vw,16px)] text-biloxi-blue"
            >
              View History
            </a>
          </div>
        </section>

        {/* Daily calorie goal progress bar */}
        <section
          aria-label="Daily calorie goal progress"
          className="flex w-full flex-col gap-[4px] px-[clamp(4px,2vw,24px)]"
        >
          <p className="text-right font-poppins text-[clamp(10px,0.9vw,12px)] text-purple-anemone">
            70% Complete
          </p>
          <div
            className="w-full overflow-hidden rounded-full bg-cloud-gray"
            role="progressbar"
            aria-label="Daily calorie goal"
            aria-valuenow="70"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div className="w-[70%] rounded-full bg-purple-anemone py-[9px]" />
          </div>
        </section>

        {/* Meal history grid */}
        <section
          id="history"
          className="flex w-full flex-col gap-[clamp(18px,2vw,26px)] rounded-[12px] bg-frosted-sky-blue p-[clamp(18px,4vw,56px)] shadow-sm"
        >
          <div className="flex w-full items-center justify-between gap-[16px]">
            <h2 className="font-poppins text-[clamp(16px,1.7vw,20px)] font-medium text-black">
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

          <div className="grid w-full grid-cols-1 gap-[clamp(12px,2vw,24px)] 640:grid-cols-2 1024:grid-cols-4">
            {meals.map((meal, index) => (
              <article
                key={`${meal.name}-${index}`}
                className="flex w-full flex-col gap-[8px] rounded-[12px] border border-nickel-gray/60 bg-white px-[clamp(14px,1.5vw,20px)] py-[clamp(18px,2vw,24px)]"
              >
                <h3 className="font-poppins text-[clamp(14px,1.4vw,18px)] text-tangerine-orange">
                  {meal.name}
                </h3>
                <p className="font-poppins text-[clamp(14px,1.3vw,16px)] text-funky-gray">
                  {meal.calories}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* add food form */}
        {showAddFood && (
          <section
            ref={addFoodSectionRef}
            aria-label="Add Food"
            className="flex w-full flex-col gap-[clamp(10px,1.4vw,16px)] rounded-[12px] bg-cloud-break-3 p-[clamp(8px,1.2vw,12px)]"
          >
            <h2 className="font-poppins text-[clamp(16px,2vw,20px)] font-medium text-black">
              Add Food
            </h2>
            <div className="flex w-full flex-col gap-[clamp(18px,2.5vw,28px)] rounded-[12px] bg-white px-[clamp(14px,4vw,40px)] py-[clamp(14px,2vw,22px)]">
              <div className="grid w-full grid-cols-1 gap-[clamp(14px,2vw,20px)] 640:grid-cols-2">
                <label className="flex w-full flex-col gap-[6px] font-poppins text-[clamp(15px,1.8vw,18px)] font-normal text-black">
                  Meal Type
                  <input
                    type="text"
                    placeholder="Value input"
                    className="w-full rounded-[8px] border border-rainy-grey px-[12px] py-[10px] font-lato text-[clamp(14px,1.5vw,16px)] font-normal text-dim-grey outline-none placeholder:text-dim-grey"
                  />
                </label>
                <label className="flex w-full flex-col gap-[6px] font-poppins text-[clamp(15px,1.8vw,18px)] font-normal text-black">
                  Calories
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
                  onClick={() => setShowAddFood(false)}
                  className="w-[40%] 640:w-[22%] 1024:w-[16%] rounded-[15px] border border-biloxi-blue bg-white px-[20px] py-[12px] font-lato text-[clamp(15px,1.8vw,20px)] font-normal text-biloxi-blue cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
};

export default EnergyConsumed;


