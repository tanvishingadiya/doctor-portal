import { useRef } from "react";

export const OtpInput = ({ value, onChange, length = 6 }) => {
    const inputRefs = useRef([]);

    // Type a digit, then move to the next box
    const handleChange = (event, index) => {
        const { value: digit } = event.target;
        if (!/^\d*$/.test(digit)) return;

        const updatedOtp = [...value];
        updatedOtp[index] = digit.slice(-1);
        onChange(updatedOtp);

        if (digit && index < length - 1) inputRefs.current[index + 1]?.focus();
    };

    // Backspace on an empty box goes back one box
    const handleKeyDown = (event, index) => {
        if (event.key === "Backspace" && !value[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    // Paste a full OTP
    const handlePaste = (event) => {
        event.preventDefault();

        const pastedOtp = event.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, length);

        if (!pastedOtp) return;

        onChange(Array.from({ length }, (_, index) => pastedOtp[index] ?? ""));
        inputRefs.current[Math.min(pastedOtp.length, length - 1)]?.focus();
    };

    return (
        <div
            className="flex w-full items-center justify-center gap-1 768:gap-1.25"
            onPaste={handlePaste}
        >
            {value.map((digit, index) => (
                <input
                    key={index}
                    ref={(element) => {
                        inputRefs.current[index] = element;
                    }}
                    value={digit}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    maxLength={1}
                    aria-label={`OTP digit ${index + 1}`}
                    onChange={(event) => handleChange(event, index)}
                    onKeyDown={(event) => handleKeyDown(event, index)}
                    className="aspect-square min-w-0 max-w-13.75 flex-1 border border-overcast-concrete bg-cloud-gray/30 p-0 text-center font-lato text-lg font-semibold text-charcoal outline-none transition-colors first:rounded-l-[5px] last:rounded-r-[5px] focus:border-tomato-bisque 768:text-[22px]"
                />
            ))}
        </div>
    );
};