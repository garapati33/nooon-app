import { Client as PostmarkClient } from "postmark";
import { getLink } from "./utils";
// import { NudgeEmail } from "../../../react-email/emails/nudge-email";

const emailClient = new PostmarkClient(process.env.POSTMARK_API_KEY!);
const from = process.env.NEXT_PUBLIC_POSTMARK_DEV_MAIL || "no-reply@nooon.app";

const LOGIN_PATH = "/sign-in";

export async function sendEmail(
  recipient: string,
  subject: string,
  body: string,
) {
  try {
    // console.log(`Sending email to ${recipient} with subject: ${subject}`);
    // Make sure we're using a valid email format
    const validatedRecipient = recipient.trim();
    const validatedFrom = from.trim();

    if (!validatedRecipient || !validatedFrom) {
      console.error("Invalid email addresses:", {
        from: validatedFrom,
        to: validatedRecipient,
      });
      throw new Error("Invalid email addresses");
    }

    // Check if we have a valid API key
    if (!process.env.POSTMARK_API_KEY) {
      console.error("Missing Postmark API key");
      throw new Error("Missing Postmark API key");
    }

    const result = await emailClient.sendEmail({
      From: validatedFrom,
      To: process.env.NEXT_PUBLIC_POSTMARK_DEV_MAIL || validatedRecipient,
      Subject: subject,
      HtmlBody: body,
    });

    console.log("Email sent successfully. Result:", result);
    return result;
  } catch (error) {
    console.error("Failed to send email:", error);
    throw error;
  }
}

export async function newUserInvitationEmail(
  recipient: string,
  organizationName: string,
  magicLink: string,
  password?: string,
) {
  const emailBody = `
    <html>
      <body>
        <h1>You have been invited to ${organizationName}</h1>
        
        <p>You can login with the password below</p>
        ${password ? `<p>Your password is: <strong>${password}</strong></p>` : ""}

        We highly recommend changing your password after your first login.
        
        <p><a href="${getLink(magicLink)}">Click here to start</a></p>
      </body>
    </html>
  `;

  return await sendEmail(
    recipient,
    `nooon - You have been invited to ${organizationName}`,
    emailBody,
  );
}

export async function existingUserInvitationEmail(
  recipient: string,
  organizationName: string,
) {
  const emailBody = `
    <html>
      <body>
        <h1>You have been invited to ${organizationName}</h1>
        <p>You can access the organization by logging in to your account.</p>
        <p>Click <a href="${getLink(LOGIN_PATH)}">here</a> to login.</p>
      </body>
    </html>
  `;

  return await sendEmail(
    recipient,
    `nooon - You have been invited to ${organizationName}`,
    emailBody,
  );
}

export async function newWorkerInvitationEmail(
  recipient: string,
  magicLink: string,
) {
  const emailBody = `
    <html>
      <body>
        <h1>You have been invited to Nooon.</h1>
        <p>You can login and set your password by clicking the link below</p>
        <p><a href="${getLink(magicLink)}">Click here to start</a></p>
      </body>
    </html>
  `;

  return await sendEmail(
    recipient,
    "nooon - You have been invited to Nooon",
    emailBody,
  );
}

export async function existingWorkerInvitationEmail(recipient: string) {
  const emailBody = `
    <html>
      <body>
        <h1>You have been invited to Nooon.</h1>
        <p>You can access the platform by logging in to your account.</p>
        <p>Click <a href="${getLink(LOGIN_PATH)}">here</a> to login.</p>
      </body>
    </html>
  `;

  return await sendEmail(
    recipient,
    "nooon - You have been invited to Nooon",
    emailBody,
  );
}

// export async function sendNudgeEmail({
//   to,
//   subject,
//   body,
// }: {
//   to: string;
//   subject: string;
//   body: string;
// }) {
//   return await sendEmail(to, subject, `<html><body>${body}</body></html>`);
// }

// export async function sendNudgeEmailHtml({
//   to,
//   subject,
//   hotelName,
//   campaignName,
//   changeMessage,
//   actionText,
//   actionHref,
// }: {
//   to: string;
//   subject: string;
//   hotelName?: string;
//   campaignName?: string;
//   changeMessage?: string;
//   actionText?: string;
//   actionHref?: string;
// }) {
//   const html = await render(NudgeEmail(subject, hotelName != null ? hotelName : "", campaignName != null ? campaignName : "", changeMessage, actionText, actionHref));
//   return await sendEmail(to, subject, html);
// }
