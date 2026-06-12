import { NextRequest, NextResponse } from "next/server";
import YahooFinance from "yahoo-finance2";
import { prisma } from "@/lib/prisma";

const yahooFinance = new YahooFinance({
  suppressNotices: ["yahooSurvey", "ripHistorical"],
});

type YahooQuote = {
  symbol?: string;
  regularMarketPrice?: number;
  regularMarketPreviousClose?: number;
  regularMarketChangePercent?: number;
  regularMarketVolume?: number;
  quoteType?: string;
  currency?: string;
};

function isNormalStockSymbol(symbol: string) {
  return /^[A-Z]{1,5}$/.test(symbol);
}

async function getTopLosersFromYahoo() {
  const response = await yahooFinance.screener({
    scrIds: "day_losers",
    count: 100,
  });

  return response.quotes as YahooQuote[];
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const minPrice = Math.max(
      0,
      Number(searchParams.get("minPrice") ?? 60)
    );

    const minDrop = Math.max(
      0,
      Number(searchParams.get("minDrop") ?? 1)
    );

    const minVolume = Math.max(
      0,
      Number(searchParams.get("minVolume") ?? 500000)
    );

    const limit = Math.max(
      1,
      Number(searchParams.get("limit") ?? 20)
    );

    const losers = await getTopLosersFromYahoo();

    await prisma.stockCandidate.deleteMany();

    const filteredLosers = losers
      .filter((stock) => stock.symbol)
      .filter((stock) => isNormalStockSymbol(stock.symbol as string))
      .filter((stock) => stock.currency === "USD")
      .filter((stock) => stock.quoteType === "EQUITY")
      .filter((stock) => Number(stock.regularMarketPrice) >= minPrice)
      .filter((stock) => Number(stock.regularMarketVolume) >= minVolume)
      .filter(
        (stock) =>
          Math.abs(Number(stock.regularMarketChangePercent)) >= minDrop
      )
      .filter((stock) => Number(stock.regularMarketChangePercent) < 0)
      .sort(
        (a, b) =>
          Number(a.regularMarketChangePercent) -
          Number(b.regularMarketChangePercent)
      )
      .slice(0, limit);

    const results = [];

    for (const stock of filteredLosers) {
      const candidate = await prisma.stockCandidate.create({
        data: {
          symbol: stock.symbol!,
          currentPrice: Number(Number(stock.regularMarketPrice).toFixed(2)),
          previousClose: Number(
            Number(
              stock.regularMarketPreviousClose ?? stock.regularMarketPrice
            ).toFixed(2)
          ),
          dropPercent: Number(
            Number(stock.regularMarketChangePercent).toFixed(2)
          ),
          return90d: 0,
          volatility90d: 0,
          avgVolume30: Number(stock.regularMarketVolume ?? 0),
          score: Math.abs(Number(stock.regularMarketChangePercent)),
        },
      });

      results.push(candidate);
    }

    results.sort((a, b) => a.dropPercent - b.dropPercent);

    return NextResponse.json({
      filters: {
        minPrice,
        minDrop,
        minVolume,
        limit,
      },
      count: results.length,
      results,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Yahoo scan failed",
        details: String(error),
      },
      { status: 500 }
    );
  }
}