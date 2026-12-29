// Welcome girl illustration shown on the right side of the banner
import welcomeGirl from "../../../assets/icons/patient/welcome_girl.svg";

// Only "name" comes from dummy data. The subtitle is fixed text, so it is written here.
function WelcomeBanner({ name }) {
  return (
    // Outer wrapper
    <div className="mt-[44px] w-full">
      {/* Banner box:Right padding leaves space for the girl */}
      <div className="relative flex h-[229px] w-full items-center rounded-[16px] bg-gradient-to-r from-byzantine-night-blue via-lilac-geode to-utterly-pink pl-[85px] pr-[380px] @max-[700px]/dashboard:h-[180px] @max-[700px]/dashboard:pl-[24px] @max-[700px]/dashboard:pr-[150px]">
        {/* Text block */}
        <div className="flex min-w-0 flex-col gap-[12px]">
          {/* Heading: "Welcome back," is fixed, {name} is dynamic */}
          <h1 className="font-Poppins text-[40px] font-semibold leading-[60px] text-white @max-[700px]/dashboard:text-[24px] @max-[700px]/dashboard:leading-[32px]">
            Welcome back, {name}!
          </h1>
          {/* Subtitle: fixed text, no props needed */}
          <p className="font-Lato text-[24px] font-normal leading-[29px] text-white @max-[700px]/dashboard:text-[14px] @max-[700px]/dashboard:leading-[20px]">
            Let’s check your health updates and stay on track.
          </p>
        </div>

        {/* White blurred ellipse behind the girl  */}
        <div className="pointer-events-none absolute right-[72px] top-[-33px] h-[270px] w-[261px] rounded-full bg-white/40 blur-[9.45px] @max-[700px]/dashboard:right-[20px] @max-[700px]/dashboard:top-[-20px] @max-[700px]/dashboard:h-[150px] @max-[700px]/dashboard:w-[130px]" />

        {/* Girl image */}
        <img
          src={welcomeGirl}
          alt="Welcome"
          className="pointer-events-none absolute right-[44px] top-[-44px] h-[259px] w-[318px] object-contain @max-[700px]/dashboard:right-[12px] @max-[700px]/dashboard:top-[-20px] @max-[700px]/dashboard:h-[140px] @max-[700px]/dashboard:w-[120px]"
        />
      </div>
    </div>
  );
}

// Export so the dashboard page can use this banner
export default WelcomeBanner;