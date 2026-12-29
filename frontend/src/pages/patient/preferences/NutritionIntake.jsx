// ---------------------------------All imports-------------------------------------//
import { Link, useNavigate } from 'react-router-dom';
import { BackButton } from '../../../components/patient/community/CommunityUI';
import { nutritionIntakeData as nutrients } from '../../../data/patient/NutritionIntakeData';
import energyIcon from '../../../assets/icons/patient/active_energy.svg';
import bloodGlucoseIcon from '../../../assets/icons/patient/blood_glucose.svg';
import carbohydratesIcon from '../../../assets/icons/patient/carbohydrates_icon.svg';
import proteinIcon from '../../../assets/icons/patient/protein_icon.svg';
import sugarIcon from '../../../assets/icons/patient/sugar_icon.svg';
import fiberIcon from '../../../assets/icons/patient/fiber_icon.svg';
import calciumIcon from '../../../assets/icons/patient/calcium_icon.svg';
import sodiumIcon from '../../../assets/icons/patient/sodium_icon.svg';
import potassiumIcon from '../../../assets/icons/patient/potassium_icon.svg';
import vitaminCIcon from '../../../assets/icons/patient/vitamin_c_icon.svg';
import vitaminDIcon from '../../../assets/icons/patient/vitamin_d_icon.svg';
import rightArrowIcon from '../../../assets/icons/patient/gray_right_arrow.svg';

// Maps each nutrient icon key to its imported SVG asset
const nutrientIcons = {
  energy: energyIcon,
  bloodGlucose: bloodGlucoseIcon,
  carbohydrates: carbohydratesIcon,
  protein: proteinIcon,
  sugar: sugarIcon,
  fiber: fiberIcon,
  calcium: calciumIcon,
  sodium: sodiumIcon,
  potassium: potassiumIcon,
  vitaminC: vitaminCIcon,
  vitaminD: vitaminDIcon,
  fat: bloodGlucoseIcon,
};

// Page component displaying the patient's nutrition and intake metrics in a 2-column grid
const NutritionIntake = () => {
  // Used by the Back button to return to the measurements overview
  const navigate = useNavigate();

  return (
    <main className="w-full p-[clamp(10px,2vw,20px)] 1024:p-[clamp(20px,2.5vw,30px)]">
      {/* Top back navigation */}
      <div className="flex w-full justify-end pb-[12px]">
        <BackButton
          label="Back"
          onClick={() => navigate('/patient/preferences/measurements')}
        />
      </div>

      {/* Main Nutrition & Intake container */}
      <section className="flex w-full flex-col gap-[clamp(12px,1.5vw,18px)] rounded-[10px] bg-cloud-break p-[clamp(10px,1.5vw,16px)] 640:rounded-[16px] 640:p-[clamp(14px,2vw,22px)]">
        <h1 className="font-poppins text-[clamp(20px,2.2vw,28px)] font-medium text-liberty-blue">
          Nutrition &amp; Intake
        </h1>

        {/* Responsive 2-column grid of nutrient cards */}
        <div className="grid w-full grid-cols-1 gap-[clamp(10px,1.4vw,18px)] rounded-[10px] bg-white p-[clamp(10px,1.3vw,18px)] 640:rounded-[14px] 640:p-[clamp(14px,1.8vw,24px)] 768:grid-cols-2">
          {nutrients.map(({ name, value, target, icon, iconBackground, path }) => (
            <article
              key={name}
              className="flex w-full items-center justify-between gap-[12px] rounded-[12px] border border-nickel-gray/60 bg-white px-[clamp(10px,1.3vw,16px)] py-[clamp(14px,1.6vw,18px)]"
            >
              {/* Nutrient icon, name, value, and goal/limit */}
              <div className="flex flex-1 flex-col gap-[8px]">
                <div className="flex flex-wrap items-center gap-x-[clamp(10px,1.5vw,18px)] gap-y-[4px]">
                  <span
                    aria-hidden="true"
                    className="flex w-[10%] 640:w-[7%] 1024:w-[6%] aspect-square shrink-0 items-center justify-center"
                    style={iconBackground ? { backgroundColor: iconBackground } : undefined}
                  >
                    <img
                      src={nutrientIcons[icon]}
                      alt=""
                      className="w-full aspect-square object-contain"
                    />
                  </span>
                  <h2 className="font-poppins text-[clamp(14px,1.4vw,18px)] font-medium text-black">
                    {name}
                  </h2>
                  <span className="font-poppins text-[clamp(14px,1.4vw,18px)] text-tangerine-orange">
                    {value}
                  </span>
                </div>
                <p className="font-poppins text-[clamp(12px,1.2vw,16px)] text-funky-gray">
                  {target}
                </p>
              </div>

              {/* Only the right arrow icon is clickable when a route exists */}
              {path ? (
                <Link
                  to={path}
                  aria-label={`View ${name} details`}
                  className="flex items-center justify-center p-[6px] shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure-blue rounded"
                >
                  <img
                    src={rightArrowIcon}
                    alt=""
                    aria-hidden="true"
                    className="w-[10px] aspect-square object-contain"
                  />
                </Link>
              ) : (
                <div className="flex items-center justify-center p-[6px] shrink-0">
                  <img
                    src={rightArrowIcon}
                    alt=""
                    aria-hidden="true"
                    className="w-[10px] aspect-square object-contain"
                  />
                </div>
              )}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};

export default NutritionIntake;