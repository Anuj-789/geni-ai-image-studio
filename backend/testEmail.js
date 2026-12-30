import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: process.env.EMAIL_SECURE === "true",

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

try {
  console.log("Checking SMTP connection...");

  await transporter.verify();

  console.log("SMTP Connection Successful!");

  const result = await transporter.sendMail({
    from: {
      name: "AI Image Generator",
      address: process.env.EMAIL_FROM,
    },

    to: process.env.EMAIL_USER,

    subject: "AI Image Generator - Test Email",

    text: "Congratulations! Your email service is working successfully.",

    html: `
      <h2>AI Image Generator</h2>
      <p>Congratulations!</p>
      <p>Your email service is working successfully.</p>
    `,
  });

  console.log("Email Sent Successfully!");
  console.log("Message ID:", result.messageId);

} catch (error) {
  console.error("Email Sending Failed!");
  console.error("Code:", error.code);
  console.error("Message:", error.message);
}