/* Appointment booking imports */
import { useCallback, useEffect, useState } from "react";
import BookingStepper from "./BookingStepper";
import GetStartedStep from "./GetStartedStep";
import PricingStep from "./PricingStep";
import LobbyStep from "./LobbyStep";
import ConsultationStep from "./ConsultationStep";

import { bookingData } from "../../../../data/patient/appointmentData";
import { getAppointmentById } from "../../../../services/patient/appointmentservice";

/* Booking page: manages the 4-step booking flow with live backend data */
const BookAppointment = ({ step, appointmentId, docId, onStepChange, onExit, onEnd }) => {
  const stepIds = bookingData.steps.map((item) => item.id);
  const stepIndex = stepIds.indexOf(step);

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadCurrentAppointment = useCallback(async (id) => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await getAppointmentById(id);
      setAppointment(data);
    } catch (_error) {
      // Child steps show safe fallbacks if fetch fails
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (appointmentId && step !== "get-started") {
      loadCurrentAppointment(appointmentId);
    }
  }, [appointmentId, step, loadCurrentAppointment]);

  // Back: first step goes to the list; other steps go one step back
  const goBack = () => {
    if (stepIndex === 0) {
      onExit();
    } else {
      onStepChange(stepIds[stepIndex - 1], appointmentId);
    }
  };

  // Next: opens the next step with the active appointmentId
  const goNext = (nextAppointmentId = appointmentId) => {
    onStepChange(stepIds[stepIndex + 1], nextAppointmentId);
  };

  const stepPages = {
    "get-started": (
      <GetStartedStep
        docId={docId}
        onBack={goBack}
        onNext={(createdAppointment) => {
          setAppointment(createdAppointment);
          goNext(createdAppointment?.id);
        }}
      />
    ),
    pricing: (
      <PricingStep
        appointmentId={appointmentId}
        appointment={appointment}
        loading={loading}
        onBack={goBack}
        onNext={(updatedAppointment) => {
          if (updatedAppointment) setAppointment(updatedAppointment);
          goNext(appointmentId);
        }}
      />
    ),
    lobby: (
      <LobbyStep
        appointmentId={appointmentId}
        appointment={appointment}
        onCancel={onExit}
        onAppointmentUpdated={setAppointment}
        onNext={(updatedAppointment) => {
          if (updatedAppointment) setAppointment(updatedAppointment);
          goNext(appointmentId);
        }}
      />
    ),
    consultation: (
      <ConsultationStep
        key={appointmentId || "missing"}
        appointmentId={appointmentId}
        appointment={appointment}
        onBackToLobby={() => onStepChange("lobby", appointmentId)}
        onEnd={() => onEnd(appointmentId)}
      />
    ),
  };

  return (
    <main className="min-h-screen w-full min-w-0 bg-white px-5 pb-5">
      <BookingStepper steps={bookingData.steps} currentStep={step} />

      <div className="mt-[10px]">{stepPages[step]}</div>
    </main>
  );
};

export default BookAppointment;
