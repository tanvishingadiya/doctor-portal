/* Lobby imports */
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { API_BASE_URL } from "../../../../services/apiClient";
import { authStore } from "../../../../services/store/authStore";
import profileBlankIcon from "../../../../assets/icons/patient/profile_blank.svg";
import { bookingData } from "../../../../data/patient/appointmentData";
import {
  cancelAppointment,
  updateConsultation,
  updateLobbyStatus,
  getAppointmentById,
} from "../../../../services/patient/appointmentservice";

/* Lobby step: Step 3 of booking — Join Consultation or Cancel Appointment */
const LobbyStep = ({ appointmentId, appointment, onCancel, onNext, onAppointmentUpdated }) => {
  const { doctor, lobby, deviceChecks } = bookingData;
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [incomingCall, setIncomingCall] = useState(false);
  const [declined, setDeclined] = useState(false);
  const [deviceStatus, setDeviceStatus] = useState({ camera: null, microphone: null, internet: navigator.onLine });
  const [testingDevice, setTestingDevice] = useState("");
  const [cameraPreviewStream, setCameraPreviewStream] = useState(null);
  const callSocketRef = useRef(null);
  const cameraPreviewRef = useRef(null);

  const doctorName = appointment?.doctorName || doctor.name;
  const consultationType = appointment?.consultationType || doctor.consultationType;
  const lobbyStatus = appointment?.lobby_status || lobby.status;
  const waitTime = appointment?.estimated_wait_minutes
    ? `${appointment.estimated_wait_minutes} minutes`
    : lobby.waitTime;
  const status = String(appointment?.status || "").trim().toLowerCase().replace(/[ _-]+/g, "_");
  const canJoin = status === "in_progress";

  useEffect(() => {
    const updateOnlineStatus = () => setDeviceStatus((current) => ({ ...current, internet: navigator.onLine }));
    window.addEventListener("online", updateOnlineStatus);
    window.addEventListener("offline", updateOnlineStatus);
    return () => {
      window.removeEventListener("online", updateOnlineStatus);
      window.removeEventListener("offline", updateOnlineStatus);
    };
  }, []);

  useEffect(() => {
    if (!cameraPreviewStream) return undefined;
    if (cameraPreviewRef.current) {
      cameraPreviewRef.current.srcObject = cameraPreviewStream;
      cameraPreviewRef.current.play().catch(() => {});
    }
    return () => cameraPreviewStream.getTracks().forEach((track) => track.stop());
  }, [cameraPreviewStream]);

  const testDevice = async (device) => {
    setTestingDevice(device);
    setErrorMessage("");
    if (device === "camera") setCameraPreviewStream(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera and microphone access is unavailable in this browser.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: device === "camera",
        audio: device === "microphone",
      });
      if (device === "camera") {
        setCameraPreviewStream(stream);
      } else {
        stream.getTracks().forEach((track) => track.stop());
      }
      setDeviceStatus((current) => ({ ...current, [device]: true }));
    } catch (error) {
      setDeviceStatus((current) => ({ ...current, [device]: false }));
      setErrorMessage(error.message || `Could not access the ${device}. Check browser permissions and try again.`);
    } finally {
      setTestingDevice("");
    }
  };
  useEffect(() => {
    if (!appointmentId || !canJoin) return undefined;
    const token = authStore.getToken();
    if (!token) return undefined;
    const socket = io(API_BASE_URL.replace(/\/api\/?$/, ""), {
      auth: { token },
      transports: ["websocket", "polling"],
    });
    callSocketRef.current = socket;
    socket.on("connect", () => {
      socket.emit("call:join", { appointmentId }, (result) => {
        if (!result?.success) setErrorMessage(result?.message || "Could not connect to call notifications.");
      });
    });
    socket.on("call:incoming", async () => {
      try {
        const updated = await getAppointmentById(appointmentId);
        onAppointmentUpdated?.(updated);
        if (String(updated.status).trim().toLowerCase().replace(/[ _-]+/g, "_") === "in_progress") setIncomingCall(true);
      } catch { /* The next status refresh can recover. */ }
    });
    socket.on("call:error", (result) => setErrorMessage(result?.message || "Call notification failed."));
    return () => {
      socket.disconnect();
      callSocketRef.current = null;
    };
  }, [appointmentId, canJoin, onAppointmentUpdated]);

  useEffect(() => {
    if (!appointmentId || canJoin) return undefined;
    let active = true;
    const refresh = async () => {
      try {
        const updated = await getAppointmentById(appointmentId);
        if (active) onAppointmentUpdated?.(updated);
      } catch {
        // Keep the waiting screen visible; the next poll can recover from transient errors.
      }
    };
    const timer = window.setInterval(refresh, 5000);
    return () => { active = false; window.clearInterval(timer); };
  }, [appointmentId, canJoin, onAppointmentUpdated]);

  const handleAcceptCall = () => {
    setIncomingCall(false);
    setDeclined(false);
    handleJoinConsultation();
  };

  const handleDeclineCall = () => {
    callSocketRef.current?.emit("call:decline", { appointmentId }, (result) => {
      if (!result?.success) setErrorMessage(result?.message || "Could not decline the call.");
    });
    setIncomingCall(false);
    setDeclined(true);
  };

  const handleJoinConsultation = async () => {
    if (!appointmentId || !canJoin) return;

    try {
      setBusy(true);
      setErrorMessage("");
      const socket = callSocketRef.current;
      if (!socket) throw new Error("Call signaling is unavailable. Refresh the page and try again.");
      if (!socket.connected) {
        await new Promise((resolve, reject) => {
          const timer = window.setTimeout(() => {
            socket.off("connect", onConnect);
            socket.off("connect_error", onConnectError);
            reject(new Error("Could not connect to the call. Check your connection and try again."));
          }, 10000);
          const onConnect = () => {
            window.clearTimeout(timer);
            socket.off("connect_error", onConnectError);
            resolve();
          };
          const onConnectError = (connectError) => {
            window.clearTimeout(timer);
            socket.off("connect", onConnect);
            reject(new Error(connectError.message || "Could not connect to call signaling."));
          };
          socket.once("connect", onConnect);
          socket.once("connect_error", onConnectError);
        });
      }
      const joined = await new Promise((resolve) => {
        socket.emit("call:join", { appointmentId }, (result) => resolve(result));
      });
      if (!joined?.success) throw new Error(joined?.message || "Could not join the appointment call.");
      const accepted = await new Promise((resolve) => {
        socket.emit("call:accept", { appointmentId, ready: false }, (result) => resolve(result));
      });
      if (!accepted?.success) throw new Error(accepted?.message || "Could not accept the incoming call. Please try again.");
      socket.disconnect();
      await updateLobbyStatus(appointmentId, "In Call");
      const updated = await updateConsultation(appointmentId, "start");
      onNext(updated);
    } catch (error) {
      setErrorMessage(error.message || "Could not join consultation");
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    if (!appointmentId) {
      onCancel();
      return;
    }

    try {
      setBusy(true);
      setErrorMessage("");
      await cancelAppointment(appointmentId);
      onCancel();
    } catch (error) {
      setErrorMessage(error.message || "Could not cancel appointment");
    } finally {
      setBusy(false);
    }
  };

  const checkRows = [
    { label: deviceChecks[0], result: deviceStatus.camera, key: "camera" },
    { label: deviceChecks[1], result: deviceStatus.microphone, key: "microphone" },
    { label: deviceChecks[2], result: deviceStatus.internet, key: "internet" },
  ];

  return (
    <div className="flex min-w-0 flex-col gap-[30px]">
      {incomingCall && (
        <div role="alertdialog" aria-modal="true" aria-labelledby="incoming-call-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 id="incoming-call-title" className="font-poppins text-xl font-semibold text-black">Incoming {consultationType} call</h2>
            <p className="mt-2 font-lato text-base text-dim-grey">{doctorName} is ready to start your consultation.</p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={handleDeclineCall} className="rounded-lg border border-whero-red px-5 py-3 font-lato text-whero-red">Decline</button>
              <button type="button" disabled={busy} onClick={handleAcceptCall} className="rounded-lg bg-biloxi-blue px-5 py-3 font-lato text-white disabled:opacity-60">{busy ? "Joining..." : "Accept & Join"}</button>
            </div>
          </div>
        </div>
      )}
      {declined && <div role="status" className="rounded-xl border border-orochimaru bg-white px-4 py-3 font-lato text-sm text-dim-grey">Call declined. You can join while the doctor has the consultation open.</div>}

      {errorMessage && (
        <div className="rounded-xl border border-whero-red/40 bg-cream px-4 py-3 font-lato text-sm text-whero-red">
          {errorMessage}
        </div>
      )}

      {/* Panel 1: Doctor + waiting */}
      <section className="flex min-w-0 flex-col gap-[17px] rounded-2xl bg-cloud-break px-[10px] py-5">
        <h3 className="font-poppins text-[20px] font-medium leading-[30px] text-black">
          Great, let&apos;s get started
        </h3>

        <div className="flex min-w-0 flex-col items-center gap-[14px] rounded-2xl bg-white px-4 py-6 sm:px-[41px] sm:py-9">
          {/* Doctor photo + details (centered) */}
          <div className="flex w-full flex-col items-center gap-5 border-b border-orochimaru pb-[30px] sm:gap-[30px]">
            <img
              src={profileBlankIcon}
              alt=""
              className="h-[97px] w-[97px] shrink-0 rounded-full"
            />

            <div className="flex flex-col items-center gap-2 text-center font-lato text-[18px] font-normal leading-[26px] sm:text-[22px]">
              <p className="text-black">{doctorName}</p>
              <p className="text-azul">{doctor.specialty}</p>
              <p className="text-black">Consultation Type: {consultationType}</p>
            </div>
          </div>

          {/* Waiting status */}
          <div className="flex flex-col items-center gap-5 text-center">
            <div className="flex items-center gap-3">
              <span className="h-4 w-4 shrink-0 rounded-full bg-retro-vibe" />
              <p className="font-poppins text-[18px] font-normal leading-[33px] text-dim-grey sm:text-[22px]">
                {lobbyStatus}
              </p>
            </div>

            <p className="font-lato text-[18px] font-normal leading-[26px] text-azul sm:text-[22px]">
              Estimated Wait Time: {waitTime}
            </p>

            <p className="font-lato text-[16px] font-normal leading-6 text-dim-grey sm:text-[20px]">
              Please stay on this screen. Your doctor will join shortly.
            </p>
          </div>
        </div>
      </section>

      {/* Panel 2: Device check */}
      <section className="flex min-w-0 flex-col rounded-2xl bg-cloud-break px-[10px] py-5">
        <div className="flex min-w-0 flex-col gap-[16px] rounded-2xl bg-white px-[14px] py-[16px]">
          <h3 className="font-poppins text-[20px] font-medium leading-[30px] text-black">
            Device Check:
          </h3>

          <div className="flex flex-col gap-[12px]">
            {checkRows.map(({ label, result, key }) => (
              <div
                key={key}
                className="flex min-h-[44px] items-center gap-3 rounded-md border border-orochimaru px-3 py-[10px]"
              >
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border bg-white font-lato text-xs font-semibold ${result ? "border-green-600 text-green-700" : result === false ? "border-whero-red text-whero-red" : "border-orochimaru text-dim-grey"}`}>
                  {result ? "✓" : result === false ? "!" : "—"}
                </span>

                <p className="font-poppins text-[12px] font-normal leading-4 text-dim-grey">
                  {label}{result === true ? " — ready" : result === false ? " — check failed" : key === "internet" ? " — checking" : " — not tested"}
                </p>
              </div>
            ))}
          </div>

          {cameraPreviewStream && (
            <video
              ref={cameraPreviewRef}
              muted
              autoPlay
              playsInline
              aria-label="Camera test preview"
              className="mx-auto mt-2 max-h-40 w-full max-w-xs rounded-lg bg-black object-cover"
            />
          )}

          <div className="flex flex-wrap items-center justify-center gap-1">
            <button
              type="button"
              disabled={busy || Boolean(testingDevice)}
              onClick={() => testDevice("camera")}
              className="flex min-h-7 items-center justify-center whitespace-nowrap rounded-md bg-biloxi-blue px-2 py-1 font-lato text-[10px] font-normal leading-4 text-white disabled:cursor-wait disabled:opacity-60"
            >
              {testingDevice === "camera" ? "Testing Camera..." : "Test Camera"}
            </button>

            <button
              type="button"
              disabled={busy || Boolean(testingDevice)}
              onClick={() => testDevice("microphone")}
              className="flex min-h-7 items-center justify-center whitespace-nowrap rounded-md border border-biloxi-blue bg-white px-2 py-1 font-lato text-[10px] font-normal leading-4 text-biloxi-blue disabled:cursor-wait disabled:opacity-60"
            >
              {testingDevice === "microphone" ? "Testing Microphone..." : "Test Microphone"}
            </button>
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={busy || !canJoin}
          onClick={handleJoinConsultation}
          className="flex cursor-pointer items-center justify-center whitespace-nowrap rounded-[15px] bg-biloxi-blue px-10 py-[15px] font-lato text-[20px] font-normal leading-[30px] text-white hover:bg-medium-persian-blue disabled:opacity-60 sm:px-[79px]"
        >
          {busy ? "Joining..." : canJoin ? "Join Consultation" : "Waiting for doctor to start"}
        </button>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={busy}
          onClick={handleCancel}
          className="flex cursor-pointer items-center justify-center whitespace-nowrap rounded-[15px] border border-whero-red bg-orochimaru/10 px-10 py-[15px] font-lato text-[20px] font-normal leading-[30px] text-whero-red hover:bg-sefid-white disabled:opacity-60 sm:px-[79px]"
        >
          Cancel Appointment
        </button>
      </div>
    </div>
  );
};

export default LobbyStep;
