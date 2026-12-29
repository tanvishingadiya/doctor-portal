// ---------------------------------All imports-------------------------------------//
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SearchBar } from '../../../components/patient/community/CommunityUI';
import ToggleSwitch from '../../../components/common/ToggleSwitch';
import Button from '../../../components/common/Button';
import CommunityFilters from '../../../components/patient/community/CommunityFilters';
import facebookIcon from '../../../assets/icons/patient/facebook_icon.svg';
import twitterIcon from '../../../assets/icons/patient/twitter_icon.svg';
import emailIcon from '../../../assets/icons/patient/gmail_icon.svg';
import shareIcon from '../../../assets/icons/patient/blue_empty-dot_share.svg';
import doctorImg from '../../../assets/images/doctor/standard_doctor_avatar.png';

// Page component for managing patient services, provider/pharmacy preferences, and notifications
const Preferences = () => {
  // Used to navigate to the View Measurement page
  const navigate = useNavigate();

  // it makes speciality, location, and service tabs clickable only
  const [activeSpeciality, setActiveSpeciality] = useState('Cardiologist');
  const [activeLocation, setActiveLocation] = useState('Surat');
  const [activeService, setActiveService] = useState('Medical');

  // Tracks notification toggle states for Email, SMS, and In-app alerts
  const [emailPref, setEmailPref] = useState(true);
  const [smsPref, setSmsPref] = useState(true);
  const [inAppPref, setInAppPref] = useState(true);

  // Clickable options for services, doctor specialities, and clinic locations
  const services = ['Medical', 'Nutrition', 'Mental Health', 'Fitness'];
  const specialities = ['Cardiologist', 'Dermatologist', 'General'];
  const locations = ['Surat', 'Ahmedabad', 'Vadodra'];

  return (
    <div className="flex w-full flex-col gap-[24px] p-[20px] 1024:p-[30px]">
      {/* My Services filter section */}
      <section className="flex w-full flex-col gap-[14px]">
        <h2 className="font-poppins text-[clamp(16px,2vw,20px)] font-medium text-black">
          My Services
        </h2>
        <CommunityFilters
          filters={services}
          activeFilter={activeService}
          onFilterChange={setActiveService}
        />
      </section>

      {/* Main preferences grid container */}
      <div className="flex w-full flex-col gap-[24px]">
        {/* Top Row: Provider Preferences & Preferred Pharmacy */}
        <div className="grid w-full grid-cols-1 items-stretch gap-[24px] 1024:grid-cols-2">
          {/* Provider Preferences card */}
          <div className="flex w-full flex-col gap-[24px] rounded-[16px] bg-cloud-break-3 px-[10px] py-[20px]">
            {/* First component: Provider Preferences header and search bar */}
            <div className="flex w-full flex-col gap-[17px]">
              <h2 className="px-[4px] font-poppins text-[clamp(16px,2vw,20px)] font-medium text-black">
                Provider Preferences
              </h2>

              <SearchBar
                placeholder="Search Doctor & Clinic"
                variant="box"
                className="w-full rounded-[14px] [&>input]:font-lato [&>input]:text-[clamp(14px,1.5vw,16px)] [&>input]:text-dim-grey"
              />
            </div>

            {/* Second component: Speciality and Location filter groups */}
            <div className="flex w-full flex-col gap-[20px]">
              {/* Speciality selection */}
              <div className="flex w-full flex-col gap-[12px]">
                <h3 className="px-[4px] font-poppins text-[clamp(16px,2vw,20px)] font-medium text-black">
                  Speciality
                </h3>
                <div className="flex flex-wrap gap-[10px]">
                  {specialities.map((spec) => (
                    <button
                      key={spec}
                      type="button"
                      onClick={() => setActiveSpeciality(spec)}
                      className={`rounded-[14px] border border-bellflower-blue p-[14px] transition-colors cursor-pointer ${
                        activeSpeciality === spec
                          ? 'border-vivid-purple bg-vivid-purple text-white'
                          : 'bg-white text-black'
                      }`}
                    >
                      <span className="font-poppins text-[clamp(14px,1.5vw,18px)] font-normal">
                        {spec}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Location selection */}
              <div className="flex w-full flex-col gap-[12px]">
                <h3 className="px-[4px] font-poppins text-[clamp(16px,2vw,20px)] font-medium text-black">
                  Location
                </h3>
                <div className="flex flex-wrap gap-[10px]">
                  {locations.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setActiveLocation(loc)}
                      className={`rounded-[14px] border border-bellflower-blue p-[14px] transition-colors cursor-pointer ${
                        activeLocation === loc
                          ? 'border-vivid-purple bg-vivid-purple text-white'
                          : 'bg-white text-black'
                      }`}
                    >
                      <span className="font-poppins text-[clamp(14px,1.5vw,18px)] font-normal">
                        {loc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Selected doctor card */}
            <div className="flex w-full items-center justify-between gap-[10px] rounded-[10px] bg-white p-[14px]">
              <div className="flex flex-1 items-center gap-[14px]">
                <img
                  src={doctorImg}
                  alt="Dr. Priya Sharma"
                  className="w-[14%] 640:w-[10%] aspect-square shrink-0 rounded-full object-cover"
                />
                <div className="flex flex-1 flex-col gap-[4px]">
                  <span className="font-poppins text-[clamp(16px,1.8vw,18px)] font-medium text-black">
                    Dr. Priya Sharma
                  </span>
                  <span className="flex w-full max-w-[240px] items-center gap-[10px] rounded-[4px] bg-periwinkle-white px-[4px] py-[2px] font-lato text-[clamp(14px,1.5vw,16px)] font-normal text-byzantine-night-blue">
                    Cardiologist
                  </span>
                  <span className="font-lato text-[clamp(14px,1.5vw,16px)] font-normal text-dim-grey">
                    Surat
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="font-lato text-[clamp(12px,1.2vw,14px)] font-medium text-whero-red cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>

          {/* Preferred Pharmacy card */}
          <div className="flex w-full flex-col gap-[17px] rounded-[16px] bg-cloud-break-3 px-[10px] py-[20px]">
            <h2 className="px-[4px] font-poppins text-[clamp(16px,2vw,20px)] font-medium text-black">
              Preferred Pharmacy
            </h2>

            <SearchBar
              placeholder="Search Pharmacy"
              variant="box"
              className="w-full rounded-[14px] [&>input]:font-lato [&>input]:text-[clamp(14px,1.5vw,16px)] [&>input]:text-dim-grey"
            />

            <div className="pt-[10px]">
              <div className="flex w-full items-start justify-between gap-[10px] rounded-[10px] bg-white p-[14px]">
                <div className="flex flex-col gap-[4px]">
                  <span className="font-poppins text-[clamp(16px,1.8vw,18px)] font-medium text-black">
                    Apollo Pharmacy
                  </span>
                  <span className="font-lato text-[clamp(14px,1.5vw,16px)] font-normal text-dim-grey">
                    Surat
                  </span>
                </div>
                <span className="font-lato text-[clamp(12px,1.2vw,14px)] font-medium text-azul">
                  Preferred
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row: Communication Preferences & Referral Banner */}
        <div className="grid w-full grid-cols-1 items-stretch gap-[24px] 1024:grid-cols-2">
          {/* Communication Preferences card */}
          <div className="flex w-full flex-col rounded-[16px] bg-cloud-break-3 px-[10px] py-[20px]">
            <div className="flex w-full flex-1 flex-col justify-center gap-[20px] rounded-[16px] bg-white px-[14px] py-[28px]">
              <h2 className="font-poppins text-[clamp(16px,2vw,20px)] font-medium text-black">
                Communication Preferences
              </h2>
              <div className="flex w-full flex-col gap-[20px] border border-taupe-gray rounded-[10px] px-[10px] py-[20px]">
                <div className="flex w-full items-center gap-[20px] ">
                  <span className="w-[22%] font-poppins text-[clamp(14px,1.8vw,18px)] font-medium">
                    Email
                  </span>
                  <ToggleSwitch
                    value={emailPref}
                    onChange={setEmailPref}
                    onLabel=""
                    offLabel=""
                  />
                </div>
                <div className="flex w-full items-center gap-[20px]">
                  <span className="w-[22%] font-poppins text-[clamp(14px,1.8vw,18px)] font-medium">
                    SMS
                  </span>
                  <ToggleSwitch
                    value={smsPref}
                    onChange={setSmsPref}
                    onLabel=""
                    offLabel=""
                  />
                </div>
                <div className="flex w-full items-center gap-[20px]">
                  <span className="w-[22%] font-poppins text-[clamp(14px,1.8vw,18px)] font-medium">
                    In-app
                  </span>
                  <ToggleSwitch
                    value={inAppPref}
                    onChange={setInAppPref}
                    onLabel=""
                    offLabel=""
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Referral banner card (Note: #8E2DE2 and #6A5CFF are not defined in App.css) */}
          <div className="flex w-full flex-col justify-between gap-[24px] rounded-[16px] bg-[linear-gradient(90deg,#8E2DE2,#6A5CFF,var(--color-cornflower-blue))] px-[19px] py-[21px]">
            <div className="flex flex-col gap-[8px]">
              <h2 className="font-poppins text-[clamp(20px,3vw,26px)] font-medium text-white">
                Tell your friends and family
              </h2>
              <p className="font-lato text-[clamp(16px,2vw,20px)] font-normal text-white">
                Invite friends &amp; family and get ₹5 off consultation
              </p>
            </div>

            <div className="flex w-full flex-col gap-[20px]">
              {/* Clickable social media share links */}
              <div className="flex w-full items-center gap-[clamp(16px,4vw,40px)]">
                <Link to="#" aria-label="Share on Facebook" className="shrink-0">
                  <img
                    src={facebookIcon}
                    alt="Facebook"
                    className="w-[clamp(38px,4.5vw,52px)] aspect-square object-contain"
                  />
                </Link>
                <Link to="#" aria-label="Share on Twitter" className="shrink-0">
                  <img
                    src={twitterIcon}
                    alt="Twitter"
                    className="w-[clamp(38px,4.5vw,52px)] aspect-square object-contain"
                  />
                </Link>
                <Link to="#" aria-label="Share via Email" className="shrink-0">
                  <img
                    src={emailIcon}
                    alt="Email"
                    className="w-[clamp(38px,4.5vw,52px)] aspect-square object-contain"
                  />
                </Link>
              </div>

              {/* Share and Skip action buttons */}
              <div className="flex w-full items-stretch gap-[20px] 640:gap-[45px]">
                <button
                  type="button"
                  className="flex flex-1 cursor-pointer items-center justify-center gap-[10px] rounded-[10px] bg-white px-[16px] py-[10px] 640:gap-[16px] 640:px-[20px]"
                >
                  <img
                    src={shareIcon}
                    alt=""
                    aria-hidden="true"
                    className="w-[clamp(14px,1.5vw,18px)] aspect-square shrink-0 object-contain"
                  />
                  <span className="whitespace-nowrap font-poppins text-[clamp(14px,2vw,20px)] font-medium text-azul">
                    Share
                  </span>
                </button>

                <button
                  type="button"
                  className="flex items-center justify-center gap-[10px] rounded-[10px] bg-white px-[20px] py-[10px] cursor-pointer"
                >
                  <span className="font-poppins text-[clamp(14px,2vw,20px)] font-medium text-azul">
                    Skip
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom CTA button to view body measurements */}
      <div className="flex w-full justify-center pt-[10px]">
        <Button
          shine
          className="cursor-pointer bg-biloxi-blue text-center font-lato text-[clamp(16px,3vw,20px)]"
          variant="primary"
          onClick={() => navigate('/patient/preferences/measurements')}
        >
          View Measurement
        </Button>
      </div>
    </div>
  );
};

export default Preferences;