import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const templatesDir = path.join(__dirname, "templates");

function loadTemplate(filename) {
  const filePath = path.join(templatesDir, filename);
  return fs.readFileSync(filePath, "utf-8");
}

function replacePlaceholders(template, data) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    return data[key] !== undefined ? data[key] : "";
  });
}

function createTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;

  if (!SMTP_HOST) {
    console.warn(
      "[Email] SMTP_HOST is not configured. Emails will not be sent."
    );
    return null;
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: parseInt(SMTP_PORT || "587", 10),
    secure: SMTP_PORT === "465",
    auth: SMTP_USER
      ? { user: SMTP_USER, pass: SMTP_PASS }
      : undefined,
  });
}

async function sendEmail({ to, subject, html }) {
  const transporter = createTransporter();
  if (!transporter) {
    console.warn(`[Email] Skipped sending email to ${to}: no SMTP configured`);
    return false;
  }

  const from = process.env.SMTP_FROM || "noreply@hotelmanagement.com";

  try {
    await transporter.sendMail({ from, to, subject, html });
    console.log(`[Email] Sent "${subject}" to ${to}`);
    return true;
  } catch (error) {
    console.error(`[Email] Failed to send to ${to}:`, error.message);
    return false;
  }
}

export async function sendWelcomeEmail(user, loginUrl) {
  const template = loadTemplate("welcome.html");
  const html = replacePlaceholders(template, {
    name: user.name || user.email,
    loginUrl,
  });

  return sendEmail({
    to: user.email,
    subject: "Welcome to Hotel Management",
    html,
  });
}

export async function sendPasswordResetEmail(user, resetUrl, expiryMinutes) {
  const template = loadTemplate("passwordReset.html");
  const html = replacePlaceholders(template, {
    name: user.name || user.email,
    resetUrl,
    expiry: String(expiryMinutes || 15),
  });

  return sendEmail({
    to: user.email,
    subject: "Reset Your Password - Hotel Management",
    html,
  });
}

export async function sendBookingConfirmationEmail(booking) {
  const template = loadTemplate("bookingConfirmation.html");
  const html = replacePlaceholders(template, {
    guestName: booking.guestName || booking.guest?.name || "Guest",
    bookingNumber: booking.bookingNumber || booking._id || "N/A",
    roomType: booking.roomType || booking.room?.type || "Standard",
    checkIn: booking.checkIn
      ? new Date(booking.checkIn).toLocaleDateString("en-US", {
          weekday: "short",
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : "N/A",
    checkOut: booking.checkOut
      ? new Date(booking.checkOut).toLocaleDateString("en-US", {
          weekday: "short",
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : "N/A",
    totalAmount: booking.totalAmount
      ? `$${Number(booking.totalAmount).toFixed(2)}`
      : "N/A",
  });

  return sendEmail({
    to: booking.guestEmail || booking.guest?.email,
    subject: `Booking Confirmed - #${booking.bookingNumber || booking._id || ""}`,
    html,
  });
}

export default {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendBookingConfirmationEmail,
};
