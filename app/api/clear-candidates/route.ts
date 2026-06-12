import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  await prisma.stockCandidate.deleteMany();

  return NextResponse.json({
    message: "All candidates deleted successfully.",
  });
}