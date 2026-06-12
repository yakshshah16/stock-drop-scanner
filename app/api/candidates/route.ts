import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const candidates = await prisma.stockCandidate.findMany({
    orderBy: {
      dropPercent: "asc",
    },
    take: 50,
  });

  return NextResponse.json(candidates);
}