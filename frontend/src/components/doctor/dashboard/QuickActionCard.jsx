import { Link } from "react-router-dom";


const QuickActionCard = (props) => {

  //---------------------Action Data----------------//

  // Get the action details passed from QuickActions.jsx.
  const action = props.action;


  //---------------------Return UI----------------//

  return (
    <Link
      to={action.path}
      className="box-border flex min-h-[164px] w-full cursor-pointer flex-col items-center justify-center gap-[19px] rounded-[10px] border border-american-glory bg-white px-4 py-5 text-center transition-shadow hover:shadow-md"
    >

      {/*---------------------Action Icon----------------*/}

      {/* Display the icon and its background colour from dummy data. */}
      <span
        className={
          "flex size-[50px] shrink-0 items-center justify-center rounded-[6px] " +
          action.background
        }
      >
        <img
          src={action.icon}
          alt=""
          className="size-9 object-contain"
        />
      </span>


      {/*---------------------Action Details----------------*/}

      <span className="flex w-full max-w-[198px] flex-col items-center gap-4">

        {/* Display the action title. */}
        <span className="block w-full break-words font-lato text-[18px] font-medium leading-[22px] text-black">
          {action.title}
        </span>

        {/* Display the action description. */}
        <span className="block w-full break-words font-lato text-sm leading-[17px] text-cool-gray">
          {action.description}
        </span>

      </span>

    </Link>
  );
};

export default QuickActionCard;
