import { useEffect, useRef, useState } from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import doctorAvatar from "../../../assets/images/doctor/standard_doctor_avatar.png";
import chatInputIcon from "../../../assets/icons/doctor/session_chat_input.svg";
import sendIcon from "../../../assets/icons/doctor/session_send.svg";
import endChatIcon from "../../../assets/icons/doctor/session_end_chat.svg";
import EndConsultationModal from "./EndConsultationModal";
import { chatInitialValues } from "../../../formik/initialValues/lobby.initialvalues";
import { MAX_MESSAGE_LENGTH, chatMessageSchema } from "../../../formik/validationSchema/lobby.validation";

// One message: photo + "Doctor 03:21" + bubble (patient messages sit on the right)
const ChatMessage = ({ message, patientAvatar }) => {
    const isDoctor = message.sender === "doctor";

    return (
        <li className={`flex items-start gap-3 640:gap-4 ${isDoctor ? "" : "flex-row-reverse"}`}>
            <img
                src={isDoctor ? doctorAvatar : patientAvatar}
                alt=""
                aria-hidden="true"
                className="h-10 w-10 shrink-0 rounded-full object-cover 640:h-[50px] 640:w-[50px]"
            />
            <div className={`flex w-full max-w-[80%] flex-col gap-2 ${isDoctor ? "items-start" : "items-end"}`}>
                <span className="flex gap-3 font-poppins text-base text-white 640:text-lg">
                    {isDoctor ? "Doctor" : "Patient"}
                    <span>{message.time}</span>
                </span>
                <p
                    className={`m-0 w-fit max-w-full break-words rounded-[10px] px-5 py-2.5 font-lato text-base ${isDoctor ? "border border-lilac-murmur bg-white text-black" : "bg-azul text-white"
                        }`}
                >
                    {message.text}
                </p>
            </div>
        </li>
    );
};

const ChatStage = ({ messages, patientAvatar, onSend, onEnd }) => {
    const listRef = useRef(null);
    const [confirmEnd, setConfirmEnd] = useState(false);

    // Always show the newest message
    useEffect(() => {
        if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
    }, [messages.length]);

    // Send the trimmed message and clear the box (empty messages never reach here: the schema rejects them)
    const handleSubmit = (values, { resetForm }) => {
        onSend(values.message.trim());
        resetForm();
    };

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <ul
                ref={listRef}
                aria-label="Chat messages"
                className="m-0 flex min-h-0 flex-1 list-none flex-col gap-6 overflow-y-auto p-4 640:gap-8 640:px-10 640:py-6"
            >
                {messages.length > 0 ? (
                    messages.map((message) => (
                        <ChatMessage key={message.id} message={message} patientAvatar={patientAvatar} />
                    ))
                ) : (
                    <li className="m-auto text-center font-lato text-base text-slate-mist">
                        No messages yet. Say hello to the patient.
                    </li>
                )}
            </ul>

            <Formik
                initialValues={chatInitialValues}
                validationSchema={chatMessageSchema}
                enableReinitialize
                onSubmit={handleSubmit}
            >
                {({ values }) => {
                    // Empty or whitespace-only messages cannot be sent
                    const canSend = values.message.trim().length > 0;

                    return (
                        <Form noValidate className="px-3 640:px-3.5">
                            <div className="flex h-14 items-center gap-2 rounded-lg bg-white px-3 640:gap-3 640:px-4">
                                <img src={chatInputIcon} alt="" aria-hidden="true" className="hidden h-[17px] w-auto shrink-0 640:block" />
                                <Field
                                    id="chat-message"
                                    name="message"
                                    type="text"
                                    maxLength={MAX_MESSAGE_LENGTH}
                                    placeholder="Type a message..."
                                    aria-label="Type a message"
                                    className="w-full flex-1 bg-transparent font-lato text-base text-black caret-black outline-none placeholder:text-black"
                                />
                                <button
                                    type="submit"
                                    aria-label="Send message"
                                    disabled={!canSend}
                                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-azul transition-colors hover:bg-deep-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biloxi-blue disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-azul 640:h-7 640:w-7"
                                >
                                    <img src={sendIcon} alt="" aria-hidden="true" className="h-4 w-4" />
                                </button>
                            </div>
                            <ErrorMessage name="message" component="p" className="m-0 mt-1 font-lato text-sm text-red-400" />
                        </Form>
                    );
                }}
            </Formik>

            <div className="flex justify-center px-3 pb-5 pt-4">
                <button
                    type="button"
                    onClick={() => setConfirmEnd(true)}
                    className="flex h-12 min-w-[211px] cursor-pointer items-center justify-center gap-3 rounded-[14px] bg-whero-red px-6 font-poppins text-xl text-white transition-colors hover:bg-firebrick-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                    <img src={endChatIcon} alt="" aria-hidden="true" className="h-[15px] w-auto" />
                    End Chat
                </button>
            </div>
            {confirmEnd && <EndConsultationModal onClose={() => setConfirmEnd(false)} onConfirm={onEnd} />}
        </div>
    );
};

export default ChatStage;
