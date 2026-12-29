import * as Yup from "yup";

// Longest message the doctor can send
export const MAX_MESSAGE_LENGTH = 500;

// Empty or whitespace-only messages cannot be sent
export const chatMessageSchema = Yup.object({
    message: Yup.string().trim().max(MAX_MESSAGE_LENGTH).required("Message is required"),
});
