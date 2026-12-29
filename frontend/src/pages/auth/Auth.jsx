// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useNavigate } from "react-router-dom";
import authBg from "../../assets/images/auth_bg.png";
import paramLogo from "../../assets/icons/general/param_logo.svg";
import RoleCard from "../../components/auth/RoleCard";
import { roles } from "../../data/authData";

const Auth = () => {
  // -------------------------------------------------------- All Hooks ----------------------------------------------------//

  // Used to open the sign-in page of the role the user clicks
  const navigate = useNavigate();

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center overflow-x-hidden bg-white selection:bg-purple-100">
      {/* ----------------------------------------------- Background Graphic ----------------------------------------------- */}

      {/* Faded on small screens so it doesn't clash with the content */}
      <img
        src={authBg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 -z-0 h-full w-auto max-w-[80%] select-none object-cover object-right opacity-30 768:opacity-60 1024:max-w-[60%] 1024:opacity-100"
        style={{
          // Fades the left edge of the image so it blends into the page
          WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 40%)",
          maskImage: "linear-gradient(to right, transparent 0%, black 40%)",
        }}
      />

      {/* Keeps all the content above the background image */}
      <div className="relative z-10 flex w-full flex-col items-center text-center">
        {/* ----------------------------------------------- Logo ----------------------------------------------- */}

        {/* Figma: 246 x 79 (12.8% of 1920), 110px from the top (5.7%) */}
        <img
          src={paramLogo}
          alt="Param TeleMed"
          className="mt-[6%] aspect-246/79 w-[40%] object-contain 768:mt-[4%] 768:w-[22%] 1024:w-[16%] 1920:mt-[5.7%] 1920:w-[12.8%]"
        />

        {/* ----------------------------------------------- Heading ----------------------------------------------- */}

        {/* Font size: 36px -> 44px -> 50px -> 60px (Figma). 32px below the logo at 1920 */}
        <h1 className="mt-[4%] bg-linear-to-b from-abyssal-blue to-biloxi-blue bg-clip-text px-4 font-poppins text-[36px] font-bold leading-normal text-transparent 768:text-[44px] 1024:mt-[3%] 1024:text-[50px] 1920:mt-[1.7%] 1920:text-[60px]">
          Sign In
        </h1>
        {/* ----------------------------------------------- Subtitle ----------------------------------------------- */}

        {/* Font size: 16px -> 20px -> 24px -> 30px (Figma). 6px below the heading */}
        <p className="mt-1.5 px-4 font-lato text-base font-medium text-abyssal-blue 768:text-[20px] 1024:text-[24px] 1920:text-[30px]">
          Please choose your role to continue
        </p>

        {/* ----------------------------------------------- Role Cards ----------------------------------------------- */}

        {/* Columns: 1 (mobile) -> 2 (tablet) -> 4 (from 1440px) */}
        {/* At 1920: 4 cards x 300px + 3 gaps x 60px = 1380px, which is 72% of 1920 */}
        <div className="mb-[5%] mt-[6%] grid w-[92%] grid-cols-1 justify-items-center gap-5 768:grid-cols-2 1024:mt-[4%] min-[1440px]:grid-cols-4 1920:mt-[7%] 1920:w-[72%] 1920:gap-15">
          {/* One card for each role (Patient, Doctor, Support, Admin) from authData */}
          {roles.map(({ key, title, description, icon, path }) => (
            <RoleCard
              key={key}
              role={key}
              title={title}
              description={description}
              icon={icon}
              // Support opens /auth/support; other roles use their own path
              onClick={() => navigate(key === 'support' ? '/auth/support' : path)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Auth;