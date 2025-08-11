import { UserType } from "@prisma/client";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "../db/db";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,

    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  function isPathProtected(pathname: string): boolean {
    return pathname.startsWith("/dashboard") || pathname === "/onboarding";
  }

  function isAuthenticationRoute(pathname: string): boolean {
    const authPaths = [
      "/sign-in",
      "/sign-up",
      "/email-confirmed",
      "/signed-up",
      "/api/auth/confirm",
    ];
    return authPaths.includes(pathname);
  }

  function getUserTypeRedirectPaths(userType: UserType): string[] {
    switch (userType) {
      case "ORGANIZATION_USER":
        return [
          "/onboarding",
          "/dashboard/hotels",
          "/dashboard/organizations",
          "/dashboard/hotel",
          "/dashboard/organization",
        ];
      case "INFLUENCER":
        return ["/dashboard/influencer"];
      case "NOOON_WORKER":
        return ["/dashboard/worker"];
      default:
        return ["/"];
    }
  }

  function redirectUser(
    userType: UserType,
    pathname: string,
  ): NextResponse | undefined {
    const targetPaths = getUserTypeRedirectPaths(userType);
    if (!targetPaths.some((path) => pathname.startsWith(path))) {
      if (userType === "ORGANIZATION_USER") {
        return NextResponse.redirect(new URL("/dashboard/hotels", request.url));
      }
      return NextResponse.redirect(new URL(targetPaths[0], request.url));
    }
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const userType = user?.user_metadata.userType as UserType;
  async function checkOrganizationOnboarding(): Promise<
    NextResponse | undefined
  > {
    if (userType === "ORGANIZATION_USER" && user) {
      if (request.nextUrl.pathname === "/onboarding") {
        return;
      }
      const response = await fetch(
        `${request.nextUrl.origin}/api/auth/check-onboarding?userId=${user.id}`,
        { method: "GET" },
      );
      const data = await response.json();

      // Only redirect to onboarding if not completed AND not in CAMPAIGN_CREATED stage
      if (!data.completed) {
        return NextResponse.redirect(new URL("/onboarding", request.url));
      }
    }
  }

  if (isPathProtected(request.nextUrl.pathname)) {
    if (!user) {
      console.log("Redirecting to:", "/sign-in");
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }

    // Only check onboarding for organization users
    if (userType === "ORGANIZATION_USER") {
      const onboardingRedirect = await checkOrganizationOnboarding();
      if (onboardingRedirect) return onboardingRedirect;
    }

    return redirectUser(userType, request.nextUrl.pathname);
  }

  if (isAuthenticationRoute(request.nextUrl.pathname) && user) {
    if (userType === "ORGANIZATION_USER") {
      const onboardingRedirect = await checkOrganizationOnboarding();

      if (onboardingRedirect) return onboardingRedirect;
    }

    return redirectUser(userType, request.nextUrl.pathname);
  }

  // IMPORTANT: You *must* return the supabaseResponse object as it is. If you're
  // creating a new response object with NextResponse.next() make sure to:
  // 1. Pass the request in it, like so:
  //    const myNewResponse = NextResponse.next({ request })
  // 2. Copy over the cookies, like so:
  //    myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())
  // 3. Change the myNewResponse object to fit your needs, but avoid changing
  //    the cookies!
  // 4. Finally:
  //    return myNewResponse
  // If this is not done, you may be causing the browser and server to go out
  // of sync and terminate the user's session prematurely!

  return supabaseResponse;
}
