/* Doctor appointment requests */
import AppointmentRequestCard from "./AppointmentRequestCard";


const AppointmentRequests = ({ requests = [], count = requests.length }) => {

  /* Appointment request layout */

  return (
    <section className="rounded-[12px] bg-himalayan-white px-3 pb-4 pt-3 640:px-4">

      {/* Heading */}

      {/* Display the heading and total number of new requests. */}
      <div className="mb-5 flex min-h-[36px] flex-wrap items-center gap-2">

        <h2 className="font-poppins text-[22px] font-medium leading-8 text-black">
         Appointment Requests
        </h2>

        {/* Show the total pending request count returned by the API. */}
        <span className="inline-flex h-[31px] shrink-0 items-center justify-center rounded-full bg-ghost-blue px-3 font-lato text-[15px] leading-5 text-azul">
         {count} New
        </span>

      </div>


      {/* Request Cards */}

      {requests.length > 0 ? (

        // Display one card for every appointment request.
        <div className="space-y-3">

          {requests.map((request) => (
            <AppointmentRequestCard
              key={request.id}
              request={request}
            />
          ))}

        </div>

      ) : (

        // Show this message when there are no appointment requests.
        <div className="rounded-[10px] border border-lilac-murmur bg-white px-4 py-8 text-center">

          <p className="font-lato text-sm text-cool-gray">
           No pending appointment requests.
          </p>

        </div>

      )}

    </section>
  );
};

export default AppointmentRequests;
