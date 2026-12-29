// -------------------------------------------------------- OTP Constants ----------------------------------------------------//

// Time (in seconds) the user has to enter the OTP: 104 seconds = 1:44
export const OTP_SECONDS = 104;

// -------------------------------------------------------- OTP Helper Functions : time format ----------------------------------------------------//

// Converts seconds into minutes:seconds, for example 104 -> 1:44
export const formatTime = (seconds) =>
    `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;