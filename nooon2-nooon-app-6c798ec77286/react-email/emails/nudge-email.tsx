// import {
//   Button,
//   Heading,
//   Hr,
//   Section,
//   Text,
//   Img,
//   Container,
// } from "@react-email/components";
// import * as React from "react";
// import { getLink } from "@/utils/emails/utils";
// import { EmailBase } from "../components/email-base";

// const LOGO_URL =
//   "https://kfqoxkicfiolulmzssyl.supabase.co/storage/v1/object/public/internal//1nooon-logo-white.png"; // Replace with your logo URL
// const LOGIN_PATH = "/sign-in";
// const BRAND_COLOR = "#ec4899"; // Example: pink-500

// export function NudgeEmail(
//   subject: string,
//   hotelName?: string,
//   campaignName?: string,
//   changeMessage?: string,
//   actionText?: string,
//   actionHref?: string,
// ) {
//   return (
//     <EmailBase preview={subject}>
//       <Container
//         style={{
//           background: "#fff",
//           borderRadius: 12,
//           boxShadow: "0 2px 8px rgba(236, 72, 153, 0.08)",
//           padding: 32,
//           maxWidth: 480,
//           margin: "32px auto",
//         }}
//       >
//         <Heading
//           as="h2"
//           style={{
//             color: BRAND_COLOR,
//             fontWeight: 700,
//             fontSize: 24,
//             marginBottom: 8,
//             textAlign: "center",
//           }}
//         >
//           {subject}
//         </Heading>
//         {hotelName !== "" && <Text
//           style={{
//             textAlign: "center",
//             color: "#333",
//             fontSize: 16,
//             marginBottom: 16,
//           }}
//         >
//           <div
//             style={{ textAlign: "center", color: "#333", fontSize: 16, marginBottom: 4 }}
//             dangerouslySetInnerHTML={{ __html: `Hotel: <span style="font-weight:600;">${hotelName}</span>` }}
//           />
//         </Text>}
//         {campaignName !== "" && <Text
//           style={{
//             textAlign: "center",
//             color: "#333",
//             fontSize: 16,
//             marginBottom: 16,
//           }}
//         >
//           <div
//             style={{ textAlign: "center", color: "#333", fontSize: 16, marginBottom: 4 }}
//             dangerouslySetInnerHTML={{ __html: `Campaign: <span style="font-weight:600;">${campaignName}</span>` }}
//           />
//         </Text>}
//         <Hr style={{ margin: "24px 0" }} />
//         {changeMessage && (
//           <>
//             <div
//               style={{
//                 whiteSpace: "pre-line",
//                 color: "#555",
//                 margin: "12px 0",
//                 textAlign: "center",
//                 fontSize: 16,
//               }}
//               dangerouslySetInnerHTML={{ __html: changeMessage }}
//             />
//             <Hr style={{ margin: "24px 0" }} />
//           </>
//         )}
//         <Text
//           style={{
//             textAlign: "center",
//             color: "#333",
//             fontSize: 16,
//             marginBottom: 24,
//           }}
//         >
//           Take action now to get the most out of your campaign!
//         </Text>
//         <Section className="text-center">
//   <Button
//     href={actionHref || getLink(LOGIN_PATH)}
//     target="_blank"
//     style={{
//       background: BRAND_COLOR,
//       borderRadius: 8,
//       padding: "12px 32px",
//       color: "#fff",
//       fontWeight: 700,
//       fontSize: 16,
//       textDecoration: "none",
//       display: "inline-block",
//     }}
//   >
//     {actionText || "Go to Dashboard"}
//   </Button>
// </Section>
//       </Container>
//     </EmailBase>
//   );
// }

// export default NudgeEmail;
