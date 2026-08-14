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
      <div className="min-h-screen bg-slate-950 text-emerald-400 flex flex-col items-center justify-center font-sans space-y-4">
        <div className="w-12 h-12 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
        <div className="animate-pulse text-lg font-bold tracking-wider">Calculating Standings &amp; Settlements...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="text-center space-y-3 border-b border-slate-800 pb-6">
          <div className="inline-block bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs px-3 py-1 rounded-full font-bold uppercase tracking-widest">
            {data?.isSeasonComplete ? '🎉 Season Complete' : `Gameweek ${data?.currentGW} Live`}
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-200 to-cyan-400">
            FPL Trio Showdown
          </h1>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            Weekly ₹20 Winner-Takes-All Wager | Automatic Point &amp; Rank Tracking
          </p>
        </header>

        {/* Financial & Overall Rank Standings */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-emerald-400 flex items-center gap-2">
            🏆 Manager Standings &amp; Global Ranks
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {data?.leaderboard?.map((player: any, idx: number) => (
              <div
                key={player.name}
                className={`p-6 rounded-2xl border relative overflow-hidden transition-all ${
                  idx === 0
                    ? 'bg-gradient-to-b from-emerald-950/60 to-slate-900 border-emerald-500/50 shadow-xl shadow-emerald-950/30 ring-1 ring-emerald-500/30'
                    : 'bg-slate-900/60 border-slate-800 backdrop-blur-sm'
                }`}
              >
                {idx === 0 && (
                  <span className="absolute top-3 right-3 bg-gradient-to-r from-amber-400 to-emerald-400 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow">
                    🥇 Leader
                  </span>
                )}

                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-black text-xl text-emerald-400 shadow-inner">
                    {player.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-lg font-bold text-slate-100">{player.name}</div>
                    <div className="text-xs text-slate-400 truncate max-w-[150px]">{player.teamName}</div>
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-800/80">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Overall Points</span>
                    <span className="font-bold text-slate-200">{player.totalPoints} pts</span>
                  </div>
                  
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Overall Global Rank</span>
                    <span className="font-mono text-cyan-400 font-semibold">
                      #{player.overallRank ? player.overallRank.toLocaleString() : 'N/A'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-slate-800/50">
                    <span className="text-xs font-semibold text-slate-400">Net Profit/Loss</span>
                    <span
                      className={`text-2xl font-black ${
                        player.totalEarnings >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {player.totalEarnings >= 0 ? `+₹${player.totalEarnings}` : `-₹${Math.abs(player.totalEarnings)}`}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Live End-of-Season Payment Settlement Box */}
        <section className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-teal-500/30 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-teal-300 flex items-center gap-2">
              💸 Current Settlement Breakdown
            </h2>
            <span className="text-xs font-semibold text-slate-400 bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
              {data?.isSeasonComplete ? 'Final Season Payout' : 'Live Running Balance'}
            </span>
          </div>

          <p className="text-xs text-slate-400">
            {data?.isSeasonComplete 
              ? 'Season complete! Here are the exact end-of-season payments to settle the wager:'
              : 'If the season ended today, here is who pays whom to settle the net balances:'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {data?.settlements?.length > 0 ? (
              data.settlements.map((s: any, idx: number) => (
                <div
                  key={idx}
                  className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl flex items-center justify-between shadow-inner"
                >
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-bold text-rose-400">{s.from}</span>
                    <span className="text-slate-500 text-xs">pays</span>
                    <span className="font-bold text-emerald-400">{s.to}</span>
                  </div>
                  <div className="text-xl font-black text-teal-300 font-mono">
                    ₹{s.amount}
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-2 text-center text-slate-400 text-sm py-2">
                All balances are completely even (₹0 owed).
              </div>
            )}
          </div>
        </section>

        {/* Gameweek History Table */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h2 className="text-xl font-bold mb-4 text-slate-200">
            📊 Gameweek History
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
                        <div key={s.name} className="flex justify-between max-w-[200px] text-xs">
                          <span className="text-slate-400">{s.name}:</span>
                          <span className="font-mono font-bold text-slate-200">{s.points} pts</span>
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
