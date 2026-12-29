// ---------------------------------All imports-------------------------------------//
import { Link, useNavigate } from 'react-router-dom';
import { BackButton } from '../../../components/patient/community/CommunityUI';
import Button from '../../../components/common/Button';
import activityIcon from '../../../assets/icons/patient/run_icon.svg';
import nutritionIcon from '../../../assets/icons/patient/fork_knif_icon.svg';
import fitnessIcon from '../../../assets/icons/patient/fitness_icon.svg';
import rightArrowBlue from '../../../assets/icons/patient/blue_view_right.svg';
import rightArrowGreen from '../../../assets/icons/patient/green_view_right.svg';
import rightArrowPurple from '../../../assets/icons/patient/purple_view_right.svg';

// Page component displaying the main health measurement categories
const Measurements = () => {
  // Used for back navigation and opening the Add Measurement quick action
  const navigate = useNavigate();

  return (
    <div className="flex w-full flex-col gap-[24px] p-[20px] 1024:p-[30px]">
      {/* Back navigation header */}
      <div className="flex w-full justify-end">
        <BackButton
          label="Back"
          onClick={() => navigate('/patient/preferences')}
        />
      </div>

      {/* Main measurements container */}
      <div className="flex w-full flex-col gap-[17px] rounded-[16px] bg-cloud-break-3 px-[10px] py-[20px]">
        {/* Section header and Add Measurement button */}
        <div className="flex w-full items-center justify-between px-[10px]">
          <h2 className="font-poppins text-[clamp(16px,2vw,20px)] font-medium text-black">
            Measurements
          </h2>
          <Button
            shine
            className="cursor-pointer bg-biloxi-blue text-center font-lato text-[clamp(16px,3vw,20px)]"
            variant="primary"
            onClick={() =>
              navigate('/patient/quick-actions', {
                state: { from: '/patient/preferences/measurements' },
              })
            }
          >
            + Add Measurement
          </Button>
        </div>

        {/* Measurement category cards */}
        <div className="flex w-full flex-col gap-[20px] rounded-[16px] bg-white p-[20px]">
          {/* Activity & Body Metrics card */}
          <article className="flex w-full items-center justify-between gap-[10px] rounded-[16px] border border-azure-blue bg-ice-blue p-[20px]">
            <div className="flex flex-1 items-center gap-[20px]">
              <img
                src={activityIcon}
                alt="Activity"
                className="w-[14%] 640:w-[9%] 1024:w-[6%] aspect-square shrink-0 object-contain"
              />
              <div className="flex flex-col gap-[4px]">
                <h3 className="font-poppins text-[clamp(20px,3vw,28px)] font-medium text-charcoal-slate">
                  Activity &amp; Body Metrics
                </h3>
                <p className="font-lato text-[clamp(16px,2.5vw,24px)] font-normal text-dim-grey">
                  Weight, BMI, Blood Pressure
                </p>
              </div>
            </div>
            <Link
              to="/patient/preferences/activity"
              aria-label="Open Activity and Body Metrics"
              className="flex shrink-0 items-center justify-center p-[6px] cursor-pointer"
            >
              <img
                src={rightArrowBlue}
                alt=""
                aria-hidden="true"
                className="w-[clamp(16px,2vw,24px)] aspect-square object-contain"
              />
            </Link>
          </article>

          {/* Nutrition & Intake card */}
          <article className="flex w-full items-center justify-between gap-[10px] rounded-[16px] border border-island-green bg-mint-frost p-[20px]">
            <div className="flex flex-1 items-center gap-[20px]">
              <img
                src={nutritionIcon}
                alt="Nutrition"
                className="w-[14%] 640:w-[9%] 1024:w-[6%] aspect-square shrink-0 object-contain"
              />
              <div className="flex flex-col gap-[4px]">
                <h3 className="font-poppins text-[clamp(20px,3vw,28px)] font-medium text-charcoal-slate">
                  Nutrition &amp; Intake
                </h3>
                <p className="font-lato text-[clamp(16px,2.5vw,24px)] font-normal text-dim-grey">
                  Calories, Protein, Carbs
                </p>
              </div>
            </div>
            <Link
              to="/patient/preferences/nutrition"
              aria-label="Open Nutrition and Intake"
              className="flex shrink-0 items-center justify-center p-[6px] cursor-pointer"
            >
              <img
                src={rightArrowGreen}
                alt=""
                aria-hidden="true"
                className="w-[clamp(16px,2vw,24px)] aspect-square object-contain"
              />
            </Link>
          </article>

          {/* Fitness & Health card */}
          <article className="flex w-full items-center justify-between gap-[10px] rounded-[16px] border border-orchid-purple bg-lavender-cloud p-[20px]">
            <div className="flex flex-1 items-center gap-[20px]">
              <img
                src={fitnessIcon}
                alt="Fitness"
                className="w-[14%] 640:w-[9%] 1024:w-[6%] aspect-square shrink-0 object-contain"
              />
              <div className="flex flex-col gap-[4px]">
                <h3 className="font-poppins text-[clamp(20px,3vw,28px)] font-medium text-charcoal-slate">
                  Fitness &amp; Health
                </h3>
                <p className="font-lato text-[clamp(16px,2.5vw,24px)] font-normal text-dim-grey">
                  Respiratory Rate, Peak Flow
                </p>
              </div>
            </div>
            <Link
              to="/patient/preferences/fitness"
              aria-label="Open Fitness and Health"
              className="flex shrink-0 items-center justify-center p-[6px] cursor-pointer"
            >
              <img
                src={rightArrowPurple}
                alt=""
                aria-hidden="true"
                className="w-[clamp(16px,2vw,24px)] aspect-square object-contain"
              />
            </Link>
          </article>
        </div>
      </div>
    </div>
  );
};

export default Measurements;