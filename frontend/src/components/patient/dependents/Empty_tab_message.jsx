const Empty_tab_message = ({ title, text }) => {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl bg-white px-4 py-8 text-center font-poppins sm:min-h-44">
      <p className="text-charcoal text-[clamp(20px,1.2vw,22px)]">
        {title}
      </p>

      <p className="text-dim-grey text-[clamp(18px,1.1vw,20px)]">
        {text}
      </p>
    </div>
  );
};

export default Empty_tab_message;