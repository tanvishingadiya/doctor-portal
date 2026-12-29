// ---------------------------------All imports-------------------------------------//
import { Link, useNavigate } from 'react-router-dom';
import { BackButton } from '../../../components/patient/community/CommunityUI';
import { activityBodyMetrics as metrics } from '../../../data/patient/ActivityBodyMetricsData';
import bodyWeightIcon from '../../../assets/icons/patient/body_weight.svg';
import bodyMassIcon from '../../../assets/icons/patient/body_mass.svg';
import bloodPressureIcon from '../../../assets/icons/patient/blood_pressure.svg';
import bloodOxygenIcon from '../../../assets/icons/patient/blood_oxygen.svg';
import bloodGlucoseIcon from '../../../assets/icons/patient/blood_glucose.svg';
import bodyTemperatureIcon from '../../../assets/icons/patient/body_temperature.svg';
import bodyFatIcon from '../../../assets/icons/patient/body_fat.svg';
import activeEnergyIcon from '../../../assets/icons/patient/active_energy.svg';
import basalEnergyIcon from '../../../assets/icons/patient/basal_energy.svg';
import rightArrowIcon from '../../../assets/icons/patient/gray_right_arrow.svg';

// Maps each metric's icon key to its imported SVG asset
const metricIcons = {
  bodyWeight: bodyWeightIcon,
  bodyMass: bodyMassIcon,
  bloodPressure: bloodPressureIcon,
  bloodOxygen: bloodOxygenIcon,
  bloodGlucose: bloodGlucoseIcon,
  bodyTemperature: bodyTemperatureIcon,
  bodyFat: bodyFatIcon,
  activeEnergy: activeEnergyIcon,
  basalEnergy: basalEnergyIcon,
};

// Returns the text color class based on whether the metric was synced or added manually
const getSourceColorClass = (source, sourceColor) => {
  if (source === 'Synced from Device') return 'text-liberty-green';
  if (source === 'Added Manually') return 'text-vivid-purple';
  return sourceColor || 'text-dim-grey';
};

// Page component displaying the patient's activity and body metrics list
const ActivityBodyMetrics = () => {
  // Used by the Back button to return to the measurements overview
  const navigate = useNavigate();

  return (
    <main className="w-full p-[clamp(10px,2vw,20px)] 1024:p-[clamp(20px,2.5vw,30px)]">
      {/* Top back navigation */}
      <div className="flex w-full justify-end pb-[clamp(8px,1.2vw,12px)]">
        <BackButton
          label="Back"
          onClick={() => navigate('/patient/preferences/measurements')}
        />
      </div>

      {/* Main Activity & Body Metrics container */}
      <section className="flex w-full flex-col gap-[17px] rounded-[16px] bg-cloud-break-3 px-[10px] py-[20px]">
        <h1 className="font-lato text-[clamp(20px,3vw,28px)] font-semibold text-black">
          Activity &amp; Body Metrics
        </h1>

        {/* Metric rows list */}
        <div className="flex w-full flex-col gap-[20px] rounded-[16px] bg-white p-[20px]">
          {metrics.map((metric) => {
            // Resolves the target route for metrics that have a detail page
            const path =
              metric.name === 'Body Weight'
                ? '/patient/preferences/activity/body-weight'
                : metric.path;

            return (
              <article
                key={metric.name}
                className="flex w-full items-center justify-between gap-[10px] rounded-[14px] border border-rainy-grey bg-white px-[21px] py-[15px] text-left"
              >
                {/* Metric icon, name, value, date, and source */}
                <div className="flex flex-1 flex-col gap-[10px]">
                  <div className="flex flex-wrap items-center gap-[10px] 640:gap-[clamp(10px,1.5vw,16px)]">
                    <img
                      src={metricIcons[metric.icon]}
                      alt=""
                      aria-hidden="true"
                      className="w-[7%] 640:w-[4%] 1024:w-[3%] aspect-square shrink-0 object-contain"
                    />
                    <span className="font-poppins text-[clamp(14px,1.6vw,20px)] font-normal text-black">
                      {metric.name}
                    </span>
                    <span className="font-poppins text-[clamp(14px,1.6vw,20px)] font-normal text-tangerine-orange">
                      {metric.value}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-[10px] font-poppins text-[clamp(13px,1.4vw,18px)] font-normal text-dim-grey">
                    <span>{metric.date}</span>
                    <span className={getSourceColorClass(metric.source, metric.sourceColor)}>
                      {metric.source}
                    </span>
                  </div>
                </div>

                {/* Only the right arrow icon is clickable when a route exists */}
                {path ? (
                  <Link
                    to={path}
                    aria-label={`View ${metric.name} details`}
                    className="flex items-center justify-center p-[6px] shrink-0 cursor-pointer"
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

export default ActivityBodyMetrics;