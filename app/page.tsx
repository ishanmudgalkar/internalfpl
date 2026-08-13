'use client';
import { useEffect, useState } from 'react';

export default function Home() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/fpl')
      .then((res) => res.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-emerald-400 flex items-center justify-center font-sans">
        <div className="animate-pulse text-xl font-bold tracking-wider">Fetching live FPL Scores...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="text-center space-y-2 border-b border-slate-800 pb-6">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">
            FPL Trio Showdown
          </h1>
          <p className="text-slate-400 text-sm">Weekly ₹20 Winner-Takes-All Wager | Live Auto Update</p>
        </header>

        {/* Overall Leaderboard */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
          <h2 className="text-xl font-bold mb-4 text-emerald-400 flex items-center gap-2">
            🏆 Financial Standings
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data?.leaderboard?.map((player: any, idx: number) => (
              <div
                key={player.name}
                className={`p-5 rounded-xl border relative overflow-hidden transition-all ${
                  idx === 0
                    ? 'bg-emerald-950/40 border-emerald-500/50 shadow-lg shadow-emerald-950/50'
                    : 'bg-slate-800/40 border-slate-700/50'
                }`}
              >
                {idx === 0 && (
                  <span className="absolute top-2 right-2 bg-emerald-500 text-slate-950 text-xs font-black px-2 py-0.5 rounded-full">
                    LEADER
                  </span>
                )}
                <div className="text-lg font-bold text-slate-200">{player.name}</div>
                <div className="mt-2 flex justify-between items-end">
                  <div>
                    <div className="text-xs text-slate-400">Total Points</div>
                    <div className="text-lg font-semibold">{player.totalPoints} pts</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-400">Net Profit/Loss</div>
                    <div
                      className={`text-2xl font-black ${
                        player.totalEarnings >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {player.totalEarnings >= 0 ? `+₹${player.totalEarnings}` : `-₹${Math.abs(player.totalEarnings)}`}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Gameweek Breakdown Table */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h2 className="text-xl font-bold mb-4 text-slate-200">
            📊 Gameweek Breakdown
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase text-xs">
                  <th className="py-3 px-4">GW</th>
                  <th className="py-3 px-4">Scores</th>
                  <th className="py-3 px-4">Winner(s)</th>
                  <th className="py-3 px-4 text-right">Net Payouts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {data?.gameweeks?.map((gw: any) => (
                  <tr key={gw.event} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-4 px-4 font-bold text-slate-300">GW {gw.event}</td>
                    <td className="py-4 px-4 space-y-1">
                      {gw.scores.map((s: any) => (
                        <div key={s.name} className="flex justify-between max-w-[180px]">
                          <span className="text-slate-400">{s.name}:</span>
                          <span className="font-mono font-medium">{s.points} pts</span>
                        </div>
                      ))}
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-block bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs px-2.5 py-1 rounded-md font-semibold">
                        {gw.winners.join(' & ')}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right space-y-1">
                      {Object.entries(gw.payouts).map(([name, amount]: [string, any]) => (
                        <div key={name} className="text-xs font-mono">
                          <span className="text-slate-400">{name}: </span>
                          <span className={amount >= 0 ? 'text-emerald-400 font-bold' : 'text-rose-400'}>
                            {amount >= 0 ? `+₹${amount}` : `-₹${Math.abs(amount)}`}
                          </span>
                        </div>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

      </div>
    </main>
  );
}
