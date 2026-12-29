const AuthButton = ({ children, onClick, type = "submit", className = "" }) => {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`flex w-full cursor-pointer items-center justify-center rounded-[15px] bg-linear-to-r from-tomato-bisque to-fall-river py-3 font-poppins text-[17px] font-medium text-white shadow-button transition-opacity hover:opacity-90 768:py-3.375 768:text-lg 1024:py-3.75 1024:text-xl ${className}`}
    >
      {children}
    </button>
  );
};

export default AuthButton;