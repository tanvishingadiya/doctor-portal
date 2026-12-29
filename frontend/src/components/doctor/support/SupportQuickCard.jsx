//---------------------Imports----------------//

import Button from "../../common/Button";
import SupportQuickCardContent from "./SupportQuickCardContent";

//---------------------Support Quick Card----------------//

const SupportQuickCard = (props) => {
  // Get the card details from props.
  const card = props.card;

  //---------------------New Ticket Card----------------//

  // Use a button because New Ticket scrolls to the support form.
  if (card.variant === "new-ticket") {
    return (
      <Button
        variant="unstyled"
        size="unstyled"
        className={
          "relative isolate flex w-full cursor-pointer flex-col items-start overflow-hidden rounded-[10px] p-7 text-left text-black shadow-[var(--shadow-support-card)] min-[600px]:p-8 min-[1200px]:min-h-[225px] min-[1200px]:px-5 min-[1200px]:py-10 min-[1536px]:px-[65px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biloxi-blue " +
          card.backgroundClass
        }
        onClick={props.onNewTicket}
      >
        <SupportQuickCardContent card={card} />
      </Button>
    );
  }

  if (card.variant === "live-chat") {
    return (
      <Button variant="unstyled" size="unstyled" className={"relative isolate flex w-full cursor-pointer flex-col items-start overflow-hidden rounded-[10px] p-7 text-left text-black shadow-[var(--shadow-support-card)] min-[600px]:p-8 min-[1200px]:min-h-[225px] min-[1200px]:px-5 min-[1200px]:py-10 min-[1536px]:px-[65px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biloxi-blue " + card.backgroundClass} onClick={props.onLiveChat}>
        <SupportQuickCardContent card={card} />
      </Button>
    );
  }

  //---------------------Other Support Cards----------------//

  // Use div for the cards that do not perform an action.
  return (
    <div
      className={
        "relative isolate flex flex-col items-start overflow-hidden rounded-[10px] p-7 text-left text-black shadow-[var(--shadow-support-card)] min-[600px]:p-8 min-[1200px]:min-h-[225px] min-[1200px]:px-5 min-[1200px]:py-10 min-[1536px]:px-[65px] " +
        card.backgroundClass
      }
    >
      <SupportQuickCardContent card={card} />
    </div>
  );
};

export default SupportQuickCard;
