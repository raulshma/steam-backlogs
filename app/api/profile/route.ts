import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 60 * 60 * 24 * 30, // 30 days
  path: "/",
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { apiKey, accessToken } = body;

    // Validate inputs
    if (!apiKey || typeof apiKey !== "string") {
      return NextResponse.json(
        { error: "Invalid API key" },
        { status: 400 }
      );
    }

    if (!accessToken || typeof accessToken !== "string") {
      return NextResponse.json(
        { error: "Invalid access token" },
        { status: 400 }
      );
    }

    // Validate length
    if (apiKey.length < 0 || accessToken.length < 0) {
      return NextResponse.json(
        { error: "Credentials are too short" },
        { status: 400 }
      );
    }

    // Get cookies
    const cookieStore = await cookies();

    // Set HTTP-only cookies
    cookieStore.set("steam_api_key", apiKey, COOKIE_OPTIONS);
    cookieStore.set("steam_access_token", accessToken, COOKIE_OPTIONS);

    return NextResponse.json(
      { success: true, message: "Credentials saved successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error saving credentials:", error);
    return NextResponse.json(
      { error: "Failed to save credentials" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const cookieStore = await cookies();
    const apiKey = cookieStore.get("steam_api_key")?.value;
    const accessToken = cookieStore.get("steam_access_token")?.value;

    // Return masked versions for display
    const maskCredential = (credential: string) => {
      if (credential.length <= 4) return "****";
      return "*".repeat(credential.length - 4) + credential.slice(-4);
    };

    return NextResponse.json({
      hasCredentials: !!(apiKey && accessToken),
      apiKey: apiKey ? maskCredential(apiKey) : null,
      accessToken: accessToken ? maskCredential(accessToken) : null,
    });
  } catch (error) {
    console.error("Error retrieving credentials:", error);
    return NextResponse.json(
      { error: "Failed to retrieve credentials" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const cookieStore = await cookies();
    
    // Delete cookies by setting maxAge to 0
    cookieStore.set("steam_api_key", "", { ...COOKIE_OPTIONS, maxAge: 0 });
    cookieStore.set("steam_access_token", "", { ...COOKIE_OPTIONS, maxAge: 0 });

    return NextResponse.json(
      { success: true, message: "Credentials cleared successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error clearing credentials:", error);
    return NextResponse.json(
      { error: "Failed to clear credentials" },
      { status: 500 }
    );
  }
}
