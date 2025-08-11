import { NextResponse } from "next/server";

export function GET() {
  const clientId = process.env.NEXT_PUBLIC_INSTAGRAM_CLIENT_ID;
  const redirectUri = process.env.INSTAGRAM_REDIRECT_URI;

  if (!redirectUri) {
    throw new Error("Redirect url is not set");
  }

  const scope = "instagram_business_manage_insights,instagram_business_basic";

  const authorizationUrl = `https://www.instagram.com/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(
    redirectUri,
  )}&scope=${scope}&response_type=code`;

  return NextResponse.redirect(authorizationUrl);
}
