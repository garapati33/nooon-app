import { prisma } from "@/utils/db/db";
import { exchangeShortToLongLivedToken } from "@/utils/instagram";
import { createClient } from "@/utils/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const supabase = createClient();

  const { error, data } = await supabase.auth.getUser();

  if (!data.user) {
    if (error) {
      console.error(error);
    }
    return NextResponse.redirect("/auth/login");
  }

  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.json(
      { error: "Missing code parameter" },
      { status: 200 },
    );
  }

  const clientId = process.env.NEXT_PUBLIC_INSTAGRAM_CLIENT_ID;
  const clientSecret = process.env.INSTAGRAM_CLIENT_SECRET;
  const redirectUri = process.env.INSTAGRAM_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error("Env variables are not set for instagram");
  }

  try {
    const tokenResponse = await fetch(
      "https://api.instagram.com/oauth/access_token",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          grant_type: "authorization_code",
          redirect_uri: redirectUri,
          code,
        }),
      },
    );
    const tokenData = await tokenResponse.json();

    if (!tokenData.access_token) {
      return NextResponse.json(
        { error: "Failed to get short-lived token", details: tokenData },
        { status: 400 },
      );
    }

    const longLivedTokenData = await exchangeShortToLongLivedToken(
      tokenData.access_token,
    );

    try {
      await prisma.influencer.update({
        where: { userId: data.user.id },
        data: {
          instagramToken: longLivedTokenData.accessToken,
          instagramTokenExpiry: longLivedTokenData.expiryDate,
        },
      });
    } catch (error) {
      console.error(error);
      return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }

    return NextResponse.redirect(
      new URL("/dashboard/influencer/edit", request.url),
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: "Internal Server Error", details: error.message },
      { status: 500 },
    );
  }
}
