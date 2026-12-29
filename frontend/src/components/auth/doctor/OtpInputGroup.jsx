import React, { useEffect, useRef, useState } from "react";
import { useField } from "formik";
import FieldError from "./FieldError";

export const OtpInputGroup = ({
    name = "otp",
    length = 6,
    resendSeconds = 104,
    onResend,
}) => {
    const [field, meta, helpers] = useField(name);
    const { value = [] } = field;
    const { setValue } = helpers;

    const [timeLeft, setTimeLeft] = useState(resendSeconds);
    const inputRefs = useRef([]);

    // Countdown timer logic
    useEffect(() => {
        if (timeLeft <= 0) return;
        const interval = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);
        return () => clearInterval(interval);
    }, [timeLeft]);

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remaining = seconds % 60;
        return `${minutes}:${remaining < 10 ? "0" : ""}${remaining}`;
    };

    const handleOtpChange = (index, char) => {
        const numericChar = char.replace(/\D/g, "");
        const next = [...value];

        if (!numericChar) {
            next[index] = "";
            setValue(next);
            return;
        }

        next[index] = numericChar.slice(-1);
        setValue(next);

        if (index < length - 1) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index, event) => {
        if (event.key === "Backspace" && !value[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (event) => {
        event.preventDefault();
        const pasted = event.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, length);

        if (!pasted) return;

        const next = [...value];
        pasted.split("").forEach((c, i) => {
            next[i] = c;
        });

        setValue(next);
        inputRefs.current[Math.min(pasted.length, length - 1)]?.focus();
    };

    const handleResend = () => {
        if (timeLeft > 0) return;
        setTimeLeft(resendSeconds);
        setValue(Array(length).fill(""), false);
        inputRefs.current[0]?.focus();
        if (onResend) onResend();
    };

    return (
        <div className="flex w-full flex-col items-center gap-[14px]">
            {/* 6 Digit Inputs */}
            <div
                className="flex w-full items-center justify-center gap-1.5 768:gap-3"
                onPaste={handlePaste}
            >
                {Array.from({ length }).map((_, index) => (
                    <input
                        key={index}
                        ref={(el) => (inputRefs.current[index] = el)}
                        type="text"
                        inputMode="numeric"
                        autoComplete={index === 0 ? "one-time-code" : "off"}
                        maxLength={1}
                        aria-label={`OTP digit ${index + 1}`}
                        value={value[index] || ""}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        className="h-11 w-full min-w-0 max-w-[55px] rounded-[5px] border border-overcast-concrete bg-white/30 text-center font-lato text-xl font-medium text-black outline-none focus:border-azure-blue focus:ring-1 focus:ring-azure-blue 768:h-[55px]"
                    />
                ))}
            </div>

            {/* Validation Error Message */}
            {meta.touched && meta.error && (
                <FieldError>
                    <p className="text-center font-lato text-sm text-red-500">{meta.error}</p>
                </FieldError>
            )}

            {/* Time Remaining Indicator */}
            <div className="flex items-center gap-2 font-lato text-sm text-cool-gray">
                <span>Time remaining: {formatTime(timeLeft)}</span>
            </div>

            {/* Resend OTP Button / Status Message */}
            <div className="flex items-center justify-center pt-1">
                {timeLeft > 0 ? (
                    <span className="text-center font-lato text-base font-normal leading-snug tracking-[0] text-royal-blue 768:text-[18px]">
                        Resend OTP available after timer expires
                    </span>
                ) : (
                    <button
                        type="button"
                        onClick={handleResend}
                        className="cursor-pointer font-lato text-base font-medium leading-none tracking-[0] text-royal-blue hover:underline 768:text-[18px]"
                    >
                        Resend OTP
                    </button>
                )}
            </div>
        </div>
    );
};

export default OtpInputGroup;