// ---------------------------------All imports-------------------------------------//
import { Link, useNavigate } from 'react-router-dom';
import { BackButton } from '../../../components/patient/community/CommunityUI';
import { fitnessHealthMetrics as metrics } from '../../../data/patient/FitnessHealthData';
import respiratoryRateIcon from '../../../assets/icons/patient/lung_icon.svg';
import flightsClimbedIcon from '../../../assets/icons/patient/flights_climbed.svg';
import leanBodyMassIcon from '../../../assets/icons/patient/lead_body_mass.svg';
import peakFlowIcon from '../../../assets/icons/patient/peak_flow.svg';
import peripheralPerfusionIcon from '../../../assets/icons/patient/peripheral_perfusion.svg';
import oxygenEfficiencyIcon from '../../../assets/icons/patient/blue_heart.svg';
import rightArrowIcon from '../../../assets/icons/patient/gray_right_arrow.svg';

// Maps each fitness metric icon key to its imported SVG asset
const metricIcons = {
  respiratoryRate: respiratoryRateIcon,
  flightsClimbed: flightsClimbedIcon,
  leanBodyMass: leanBodyMassIcon,
  peakFlow: peakFlowIcon,
  peripheralPerfusion: peripheralPerfusionIcon,
  oxygenEfficiency: oxygenEfficiencyIcon,
};

// Page component displaying the patient's fitness and health metrics list
const FitnessHealth = () => {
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

      {/* Main Fitness & Health container */}
      <section className="flex w-full flex-col gap-[clamp(12px,1.5vw,18px)] rounded-[10px] bg-cloud-break p-[clamp(10px,1.5vw,16px)] 640:rounded-[16px] 640:p-[clamp(14px,2vw,22px)]">
        <h1 className="font-poppins text-[clamp(20px,2.2vw,28px)] font-medium text-liberty-blue">
          Fitness &amp; Health
        </h1>

        {/* Metric rows list */}
        <div className="flex w-full flex-col gap-[clamp(10px,1.3vw,18px)] rounded-[10px] bg-white p-[clamp(10px,1.3vw,18px)] 640:rounded-[14px] 640:p-[clamp(14px,1.8vw,24px)]">
          {metrics.map((metric) => {
            // Destructures fields for the current metric row
            const { name, value, date, source, icon, path } = metric;

            return (
              <article
                key={name}
                className="flex w-full items-center justify-between gap-[12px] rounded-[12px] border border-nickel-gray/60 bg-white px-[clamp(10px,1.3vw,16px)] py-[clamp(14px,1.6vw,18px)] text-left"
              >
                {/* Metric icon, name, value, date, and source */}
                <div className="flex flex-1 flex-col gap-[8px]">
                  <div className="flex flex-wrap items-center gap-x-[clamp(10px,1.5vw,18px)] gap-y-[4px]">
                    <img
                      src={metricIcons[icon]}
                      alt=""
                      aria-hidden="true"
                      className="w-[7%] 640:w-[4%] 1024:w-[3%] aspect-square shrink-0 object-contain"
                    />
                    <h2 className="font-poppins text-[clamp(14px,1.4vw,18px)] font-medium text-black">
                      {name}
                    </h2>
                    <span className="font-poppins text-[clamp(14px,1.4vw,18px)] text-tangerine-orange">
                      {value}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-[12px] font-poppins text-[clamp(12px,1.2vw,16px)] text-funky-gray">
                    <span>{date}</span>
                    <span className={source === 'Added Manually' ? 'text-vivid-purple' : 'text-island-green'}>
                      {source}
                    </span>
                  </div>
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
            );
          })}
        </div>
      </section>
    </main>
  );
};

export default FitnessHealth;