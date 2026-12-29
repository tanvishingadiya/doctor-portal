// Pages opened by the two jumps below
const MESSAGES_PATH = "/doctor/messages";
const PATIENTS_PATH = "/doctor/patients";

/**
 * "Go to this patient" links used by Appointments and the Virtual Lobby.
 * Each returns { to, state } so it can be spread on a router <Link>:
 *  - getMessagesLink({ name, avatar })        -> this patient's conversation in Messages
 *  - getProfileLink({ name, age, patientId }) -> this patient's overview in Patients
 */
export const getMessagesLink = ({ name, avatar, patientId }) => ({
    to: MESSAGES_PATH,
    state: { patientId, patientName: name, patientAvatar: avatar },
});

export const getProfileLink = ({ name, age, patientId }) => ({
    // With a patientId the link opens that patient's file: /doctor/patients/:patientId
    to: patientId ? `${PATIENTS_PATH}/${patientId}` : PATIENTS_PATH,
    state: { patientName: name, age },
});
