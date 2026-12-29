//---------------------Imports----------------//

// Import the light overlay image used on support cards.
import tutorialsLightOverlay from "../../../assets/icons/doctor/tutorials_light_overlay.svg";

//---------------------Support Quick Card Content----------------//

// Display the icon, decoration, title and description of each card.
const SupportQuickCardContent = (props) => {
  const card = props.card;

  return (
    <>
      {/* Decorative image on the right side of the card. */}
      <img
        className="pointer-events-none absolute right-0 top-0 z-0"
        src={card.decoration}
        alt=""
      />

      {/* Light overlay across the card. */}
      <img
        className="pointer-events-none absolute left-0 top-0 z-0 w-full"
        src={tutorialsLightOverlay}
        alt=""
      />

      {/* Card icon with its background color. */}
      <span
        className={
          "relative z-[1] flex h-[55px] w-[55px] flex-none items-center justify-center rounded-[12px] " +
          card.iconBackgroundClass
        }
      >
        <img className="flex-none" src={card.icon} alt="" />
      </span>

      {/* Card title and description. */}
      <span className="relative z-[1] mt-[22px] flex w-full flex-col font-lato min-[600px]:mt-[30px]">
        <span className="break-words text-[20px] font-medium leading-6 text-black">
          {card.title}
        </span>

        <span className="mt-3 max-w-full break-words font-inter text-[16px] font-normal leading-[19px] text-hydrocarbon">
          {card.description}
        </span>
      </span>
    </>
  );
};

export default SupportQuickCardContent;
