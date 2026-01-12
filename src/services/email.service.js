import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendEmail = async (to, subject, text) => {
  try {
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to,
      subject,
      text,
    });
    console.log("Email sent via Resend");
  } catch (error) {
    console.error("Resend email failed:", error.message);
  }
};
