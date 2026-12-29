import AppointmentCard from "./AppointmentCard";
import ChecklistItem from "./ChecklistItem";
import calendarIcon from "../../../assets/icons/doctor/calendar-edit.svg";

const TodaySchedule = (props) => {

  //---------------------Appointment Data----------------//

  // Get the appointment list passed from Dashboard.jsx.
  const appointments = props.appointments || [];
  const hasAppointments = appointments.length > 0;


  //---------------------UI----------------//

  return (
    <section
      className={`flex flex-col bg-himalayan-white px-[10px] ${
        hasAppointments
          ? "rounded-[12px] pb-4"
          : "min-h-[830px] justify-between gap-[18.86px] rounded-2xl py-5"
      }`}
    >

      {/*---------------------Heading----------------*/}

      <h2
        className={
          hasAppointments
            ? "px-[3px] py-4 font-poppins text-[clamp(1.125rem,4.9vw,1.375rem)] font-medium leading-[1.45] text-black"
            : "mx-auto flex min-h-[49px] w-full max-w-[712px] items-center px-[3px] font-poppins text-[20px] font-medium leading-[30px] text-black"
        }
      >
        Today's Schedule
      </h2>


      {/*---------------------Appointment List----------------*/}

      {hasAppointments ? (

        // Display one card for each appointment.
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pb-1 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-[8px] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-cool-gray [&::-webkit-scrollbar-track]:bg-cloud-gray 1536:max-h-[70vh]">

          {appointments.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
            />
          ))}

        </div>

      ) : (

        //---------------------Empty Schedule----------------//

        // Display this design when there are no appointments.
        <div className="flex min-h-[679px] w-full flex-col items-center justify-center gap-[38px] rounded-2xl bg-white p-4">

          <div className="flex w-full max-w-[497px] flex-col gap-[38px]">

            {/* Calendar icon and empty schedule message. */}
            <div className="flex items-center gap-6">

              <div className="flex size-[65px] shrink-0 items-center justify-center rounded-[10px] bg-cloud-gray">

                <img
                  src={calendarIcon}
                  alt=""
                  className="h-10 w-10"
                />

              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-[7px]">

                <h3 className="font-poppins text-[20px] font-medium leading-[30px] text-black">
                  No Appointments Yet
                </h3>

                <p className="font-lato text-[16px] font-medium leading-[19px] text-cool-gray">
                  You don’t have any appointments or requests right now.
                </p>

              </div>

            </div>


            {/*---------------------Next Steps----------------*/}

            {/* Show helpful steps when the appointment list is empty. */}
            <div className="flex flex-col gap-5 px-5 font-lato text-[18px] leading-[22px] text-black">

              <ChecklistItem
                text="Set your availability to start receiving appointments."
                circleClass="bg-azul"
              />

              <ChecklistItem
                text="Complete your profile to go live."
                circleClass="bg-welsh-green"
              />

            </div>

          </div>

        </div>

      )}

    </section>
  );
};

export default TodaySchedule;
