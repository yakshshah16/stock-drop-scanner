"use client";

import { useEffect, useState } from "react";

type StockCandidate = {
  id: number;
  symbol: string;
  currentPrice: number;
  previousClose: number;
  dropPercent: number;
  avgVolume30: number;
};

export default function Home() {
  const [stocks, setStocks] = useState<StockCandidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState("");

  const [minPrice, setMinPrice] = useState(60);
  const [minDrop, setMinDrop] = useState(1);
  const [minVolume, setMinVolume] = useState(500000);
  const [limit, setLimit] = useState(20);

  function clampNumber(value: string, min: number) {
    if (value === "") return min;
    const parsed = Number(value);
    if (Number.isNaN(parsed)) return min;
    return Math.max(min, parsed);
  }

  function preventInvalidKeys(e: React.KeyboardEvent<HTMLInputElement>) {
    if (["-", "e", "E", "+"].includes(e.key)) {
      e.preventDefault();
    }
  }

  async function runFreshScan() {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        minPrice: String(minPrice),
        minDrop: String(minDrop),
        minVolume: String(minVolume),
        limit: String(limit),
      });

      const scanRes = await fetch(`/api/scan?${params.toString()}`, {
        cache: "no-store",
      });

      if (!scanRes.ok) {
        setLoading(false);
        return;
      }

      const candidatesRes = await fetch("/api/candidates", {
        cache: "no-store",
      });

      const data = await candidatesRes.json();

      const sorted = [...data].sort(
        (a, b) => a.dropPercent - b.dropPercent
      );

      setStocks(sorted);
      setLastUpdated(new Date().toLocaleString());
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  }

  useEffect(() => {
    runFreshScan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="min-h-screen overflow-hidden bg-[#020617] text-white">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute left-[-120px] top-[-120px] h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute right-[-120px] top-40 h-96 w-96 rounded-full bg-purple-600/20 blur-3xl" />
        <div className="absolute bottom-[-140px] left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-cyan-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-8">
        <header className="mb-8 rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="mb-4 inline-flex rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-1 text-sm text-blue-200">
                Live market scanner
              </div>

              <h1 className="max-w-3xl text-4xl font-bold tracking-tight md:text-5xl">
                Top US Stocks That Fell Today
              </h1>

              <p className="mt-4 max-w-2xl text-slate-400">
                Automatically scans Yahoo Finance losers and filters US equities
                by price, drop percentage, and volume.
              </p>

              {lastUpdated && (
                <p className="mt-3 text-sm text-slate-500">
                  Last updated: {lastUpdated}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5">
              <p className="text-sm text-slate-400">Stocks found</p>
              <p className="mt-1 text-4xl font-bold text-cyan-300">
                {loading ? "..." : stocks.length}
              </p>
            </div>
          </div>
        </header>

        <section className="mb-8 rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-xl backdrop-blur">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Scanner Filters</h2>
              <p className="text-sm text-slate-400">
                Adjust conditions and run a fresh scan.
              </p>
            </div>

            <button
              onClick={runFreshScan}
              disabled={loading}
              className="rounded-xl bg-blue-600 px-5 py-2 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Scanning..." : "Run Scan"}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
              <label className="mb-2 block text-sm text-slate-400">
                Min Price ($)
              </label>
              <input
                type="number"
                min={0}
                step={1}
                value={minPrice}
                onKeyDown={preventInvalidKeys}
                onChange={(e) =>
                  setMinPrice(clampNumber(e.target.value, 0))
                }
                onBlur={(e) =>
                  setMinPrice(clampNumber(e.target.value, 0))
                }
                className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-white outline-none transition focus:border-blue-400"
              />
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
              <label className="mb-2 block text-sm text-slate-400">
                Min Drop (%)
              </label>
              <input
                type="number"
                min={0}
                step={0.1}
                value={minDrop}
                onKeyDown={preventInvalidKeys}
                onChange={(e) =>
                  setMinDrop(clampNumber(e.target.value, 0))
                }
                onBlur={(e) =>
                  setMinDrop(clampNumber(e.target.value, 0))
                }
                className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-white outline-none transition focus:border-blue-400"
              />
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
              <label className="mb-2 block text-sm text-slate-400">
                Min Volume
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                value={minVolume}
                onKeyDown={preventInvalidKeys}
                onChange={(e) =>
                  setMinVolume(clampNumber(e.target.value, 0))
                }
                onBlur={(e) =>
                  setMinVolume(clampNumber(e.target.value, 0))
                }
                className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-white outline-none transition focus:border-blue-400"
              />
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
              <label className="mb-2 block text-sm text-slate-400">
                Max Results
              </label>
              <input
                type="number"
                min={1}
                max={100}
                step={1}
                value={limit}
                onKeyDown={preventInvalidKeys}
                onChange={(e) => setLimit(clampNumber(e.target.value, 1))}
                onBlur={(e) => setLimit(clampNumber(e.target.value, 1))}
                className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-white outline-none transition focus:border-blue-400"
              />
            </div>
          </div>
        </section>

        <section className="flex-1 rounded-3xl border border-white/10 bg-white/[0.04] shadow-xl backdrop-blur">
          {loading ? (
            <div className="flex min-h-[320px] items-center justify-center">
              <div className="text-center">
                <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-400 border-t-transparent" />
                <p className="text-slate-300">Running fresh scan...</p>
              </div>
            </div>
          ) : stocks.length === 0 ? (
            <div className="flex min-h-[320px] items-center justify-center">
              <p className="text-slate-400">
                No stocks found with the selected filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-slate-950/60 text-slate-400">
                    <th className="p-4 text-left">Symbol</th>
                    <th className="p-4 text-right">Current Price</th>
                    <th className="p-4 text-right">Previous Close</th>
                    <th className="p-4 text-right">Drop</th>
                    <th className="p-4 text-right">Volume</th>
                    <th className="p-4 text-center">Robinhood</th>
                  </tr>
                </thead>

                <tbody>
                  {stocks.map((stock) => (
                    <tr
                      key={stock.id}
                      className="border-b border-white/5 transition hover:bg-white/[0.04]"
                    >
                      <td className="p-4">
                        <a
                          href={`https://robinhood.com/stocks/${stock.symbol}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-blue-300 underline-offset-4 hover:underline"
                        >
                          {stock.symbol}
                        </a>
                      </td>

                      <td className="p-4 text-right font-medium">
                        ${stock.currentPrice.toFixed(2)}
                      </td>

                      <td className="p-4 text-right text-slate-300">
                        ${stock.previousClose.toFixed(2)}
                      </td>

                      <td className="p-4 text-right">
                        <span className="rounded-full border border-red-400/30 bg-red-500/10 px-3 py-1 font-semibold text-red-300">
                          {stock.dropPercent.toFixed(2)}%
                        </span>
                      </td>

                      <td className="p-4 text-right text-slate-300">
                        {stock.avgVolume30.toLocaleString()}
                      </td>

                      <td className="p-4 text-center">
                        <a
                          href={`https://robinhood.com/stocks/${stock.symbol}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex rounded-xl bg-emerald-500 px-4 py-2 font-semibold text-slate-950 transition hover:bg-emerald-400"
                        >
                          Open
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="mt-8 border-t border-white/10 py-6 text-center text-sm text-slate-500">
          Developed by{" "}
          <span className="font-semibold text-slate-300">Yaksh</span>
        </footer>
      </div>
    </main>
  );
}