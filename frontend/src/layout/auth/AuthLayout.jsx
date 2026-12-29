import { Outlet, useLocation } from "react-router-dom";
import authBg from "../../assets/images/auth_bg.png";

const AuthLayout = () => {
  const { pathname } = useLocation();

  return (
    // fixed inset-0 locks the wrapper to all 4 screen edges without using h-screen or vh
    <div className="fixed inset-0 flex items-center justify-center overflow-hidden px-4 py-6 font-lato 768:py-8">
      {/* Background image */}
      <img
        src={authBg}
        alt=""
        className="pointer-events-none fixed inset-0 -z-10 h-full w-full select-none object-cover"
      />

      {/* Fixed Glass Card: fills available height up to 800px, scrolls inside */}
      <div
        key={pathname}
        className="flex h-full max-h-[800px] w-full max-w-[1200px] flex-col items-center gap-9 overflow-y-auto rounded-xl border border-white/60 bg-ma-white/50 p-4 shadow-glass backdrop-blur-glass [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden 768:p-6 1024:p-7.5"
      >
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;