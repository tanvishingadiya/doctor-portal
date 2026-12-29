import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { API_BASE_URL } from "../services/apiClient";
import { authStore } from "../services/store/authStore";

const readIceServers = () => {
  try {
    const configured = import.meta.env.VITE_ICE_SERVERS;
    return configured ? JSON.parse(configured) : [{ urls: "stun:stun.l.google.com:19302" }];
  } catch { return [{ urls: "stun:stun.l.google.com:19302" }]; }
};

export const useWebRtcLobbyCall = (appointmentId, type, shouldInitiate = false) => {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [status, setStatus] = useState("Connecting to consultation…");
  const [error, setError] = useState("");
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [facingMode, setFacingMode] = useState("user");
  const peerRef = useRef(null);
  const socketRef = useRef(null);
  const streamRef = useRef(null);
  const pendingCandidates = useRef([]);
  const patientAccepted = useRef(false);
  const offerPromiseRef = useRef(null);
  const handlingOfferRef = useRef(false);
  const remoteOfferSdpRef = useRef("");

  const createPeer = useCallback(() => {
    if (peerRef.current) return peerRef.current;
    const peer = new RTCPeerConnection({ iceServers: readIceServers() });
    peerRef.current = peer;
    streamRef.current?.getTracks().forEach((track) => peer.addTrack(track, streamRef.current));
    peer.ontrack = (event) => {
      const [stream] = event.streams;
      if (stream) setRemoteStream(stream);
    };
    peer.onicecandidate = ({ candidate }) => {
      if (candidate) socketRef.current?.emit("call:ice-candidate", { appointmentId, data: candidate.toJSON() });
    };
    peer.onconnectionstatechange = () => {
      if (peer.connectionState === "connected") setStatus("Connected");
      else if (peer.connectionState === "failed") setStatus("Connection failed");
      else if (peer.connectionState === "disconnected") setStatus("Reconnecting…");
    };
    return peer;
  }, [appointmentId]);

  const flushCandidates = useCallback(async (peer) => {
    const candidates = pendingCandidates.current.splice(0);
    for (const candidate of candidates) await peer.addIceCandidate(candidate).catch(() => {});
  }, []);

  useEffect(() => {
    let mounted = true;
    let socket;
    const start = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("This browser does not support camera or microphone access.");
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: type === "video" });
        if (!mounted) { stream.getTracks().forEach((track) => track.stop()); return; }
        streamRef.current = stream;
        setLocalStream(stream);
        const token = authStore.getToken();
        if (!token) throw new Error("Please sign in again to join this consultation.");
        socket = io(API_BASE_URL.replace(/\/api\/?$/, ""), { auth: { token }, transports: ["websocket", "polling"] });
        socketRef.current = socket;
        socket.on("connect", () => {
          socket.emit("call:join", { appointmentId }, async (result) => {
            if (!result?.success) { setError(result?.message || "Could not join this appointment call."); return; }
            setStatus(result.data.peerPresent ? "Connecting to participant..." : shouldInitiate ? "Waiting for patient to join..." : "Waiting for doctor to join...");
            if (result.data.peerPresent && shouldInitiate && patientAccepted.current) await offer();
          });
        });
        socket.on("connect_error", (connectError) => setError(connectError.message || "Unable to connect to call signaling."));
        if (!shouldInitiate) {
          socket.on("call:incoming", () => {
            socket.emit("call:accept", { appointmentId, ready: true }, (result) => {
              if (!result?.success) setError("Could not accept the incoming call.");
            });
          });
        }
        socket.on("call:accepted", ({ ready } = {}) => {
          patientAccepted.current = true;
          setStatus("Patient accepted. Connecting...");
          if (shouldInitiate && ready) offer();
        });
        socket.on("call:declined", () => {
          patientAccepted.current = false;
          setStatus("Patient declined the call.");
        });
        socket.on("call:peer-joined", () => {
          setStatus("Participant joined.");
          if (shouldInitiate && patientAccepted.current) offer();
        });
        socket.on("call:offer", async ({ data } = {}) => {
          if (!data?.sdp || handlingOfferRef.current) return;
          const peer = createPeer();
          if (peer.remoteDescription?.type === "offer" && peer.remoteDescription.sdp === data.sdp) return;
          if (peer.signalingState !== "stable" || remoteOfferSdpRef.current === data.sdp) return;
          handlingOfferRef.current = true;
          remoteOfferSdpRef.current = data.sdp;
          try {
            await peer.setRemoteDescription(data);
            await flushCandidates(peer);
            const answer = await peer.createAnswer();
            await peer.setLocalDescription(answer);
            socket.emit("call:answer", { appointmentId, data: peer.localDescription });
          } catch (callError) {
            remoteOfferSdpRef.current = "";
            setError(callError.message || "Could not answer the call.");
          } finally {
            handlingOfferRef.current = false;
          }
        });
        socket.on("call:answer", async ({ data } = {}) => {
          try {
            const peer = createPeer();
            if (!peer.currentRemoteDescription) {
              await peer.setRemoteDescription(data);
              await flushCandidates(peer);
            }
          } catch (callError) { setError(callError.message || "Could not establish the call."); }
        });
        socket.on("call:ice-candidate", async ({ data } = {}) => {
          const peer = createPeer();
          if (peer.remoteDescription) await peer.addIceCandidate(data).catch(() => {});
          else pendingCandidates.current.push(data);
        });
        async function offer() {
          if (offerPromiseRef.current) return offerPromiseRef.current;
          const peer = createPeer();
          if (peer.localDescription || peer.signalingState !== "stable") return;
          const offerTask = (async () => {
            try {
              const description = await peer.createOffer();
              if (peer.signalingState !== "stable") return;
              await peer.setLocalDescription(description);
              socket.emit("call:offer", { appointmentId, data: peer.localDescription });
            } catch (callError) {
              setError(callError.message || "Could not start the call.");
            }
          })();
          offerPromiseRef.current = offerTask;
          try {
            await offerTask;
          } finally {
            if (offerPromiseRef.current === offerTask) offerPromiseRef.current = null;
          }
        }
      } catch (callError) {
        if (mounted) setError(callError.message || "Unable to start this consultation.");
      }
    };
    start();
    return () => {
      mounted = false;
      socket?.disconnect();
      peerRef.current?.close();
      peerRef.current = null;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      offerPromiseRef.current = null;
      handlingOfferRef.current = false;
      remoteOfferSdpRef.current = "";
    };
  }, [appointmentId, type, shouldInitiate, createPeer, flushCandidates]);

  const toggleMute = () => {
    const next = !isMuted;
    localStream?.getAudioTracks().forEach((track) => { track.enabled = !next; });
    setIsMuted(next);
  };
  const toggleCamera = () => {
    const next = !isCameraOff;
    localStream?.getVideoTracks().forEach((track) => { track.enabled = !next; });
    setIsCameraOff(next);
  };
  const flipCamera = async () => {
    if (type !== "video" || !streamRef.current) return;
    const nextMode = facingMode === "user" ? "environment" : "user";
    try {
      const cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: nextMode } }, audio: false });
      const nextTrack = cameraStream.getVideoTracks()[0];
      const previousTrack = streamRef.current.getVideoTracks()[0];
      const sender = peerRef.current?.getSenders().find((item) => item.track?.kind === "video");
      if (sender) await sender.replaceTrack(nextTrack);
      if (previousTrack) { streamRef.current.removeTrack(previousTrack); previousTrack.stop(); }
      streamRef.current.addTrack(nextTrack);
      setLocalStream(new MediaStream(streamRef.current.getTracks()));
      setFacingMode(nextMode);
    } catch (cameraError) { setError(cameraError.message || "Could not switch camera."); }
  };

  return { localStream, remoteStream, status, error, isMuted, isCameraOff, facingMode, toggleMute, toggleCamera, flipCamera };
};




