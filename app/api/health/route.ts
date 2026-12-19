import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "v2v-tech-engagement-showcase",
    timestamp: new Date().toISOString(),
  });
}
