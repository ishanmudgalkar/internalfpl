import { NextResponse } from 'next/server';

// ⚠️ REPLACE WITH YOUR REAL 3 PLAYERS' DATA ⚠️
const PLAYERS = [
  { id: 780699, name: 'Ishan' },
  { id: 4333299, name: 'Chinmay' },
  { id: 4300333, name: 'Sahil' },
];

const START_GW = 1;

export async function GET() {
  try {
    const staticRes = await fetch('https://fantasy.premierleague.com/api/bootstrap-static/', {
      next: { revalidate: 300 }
    });
    const staticData = await staticRes.json();
    const currentEvent = staticData.events.find((e: any) => e.is_current) || staticData.events[0];
    const currentGW = currentEvent ? currentEvent.id : 1;

    const playersData = await Promise.all(
      PLAYERS.map(async (player) => {
        const [historyRes, entryRes] = await Promise.all([
          fetch(`https://fantasy.premierleague.com/api/entry/${player.id}/history/`, { next: { revalidate: 300 } }),
          fetch(`https://fantasy.premierleague.com/api/entry/${player.id}/`, { next: { revalidate: 300 } })
        ]);
        
        const history = await historyRes.json();
        const entry = await entryRes.json();

        return {
          id: player.id,
          name: player.name,
          teamName: entry.name || 'FPL Team',
          overallRank: entry.summary_overall_rank || 0,
          history: history.current || [],
        };
      })
    );

    const gameweeks = [];
    const balances: Record<string, { name: string; teamName: string; overallRank: number; totalEarnings: number; gwWins: number; totalPoints: number }> = {};

    playersData.forEach((p) => {
      balances[p.name] = { 
        name: p.name, 
        teamName: p.teamName, 
        overallRank: p.overallRank, 
        totalEarnings: 0, 
        gwWins: 0, 
        totalPoints: 0 
      };
    });

    for (let gw = START_GW; gw <= currentGW; gw++) {
      const gwScores = playersData.map((p) => {
        const gwRecord = p.history.find((h: any) => h.event === gw);
        const points = gwRecord ? gwRecord.points - gwRecord.event_transfers_cost : 0;
        const rank = gwRecord ? gwRecord.overall_rank : 0;
        return { name: p.name, points, rank };
      });

      gwScores.forEach((s) => {
        balances[s.name].totalPoints += s.points;
      });

      const maxScore = Math.max(...gwScores.map((s) => s.points));
      const winners = gwScores.filter((s) => s.points === maxScore);

      const payouts: Record<string, number> = {};
      if (winners.length === 1) {
        gwScores.forEach((s) => {
          if (s.name === winners[0].name) {
            payouts[s.name] = 40;
            balances[s.name].gwWins += 1;
          } else {
            payouts[s.name] = -20;
          }
        });
      } else if (winners.length === 2) {
        gwScores.forEach((s) => {
          if (winners.some((w) => w.name === s.name)) {
            payouts[s.name] = 10;
            balances[s.name].gwWins += 0.5;
          } else {
            payouts[s.name] = -20;
          }
        });
      } else {
        gwScores.forEach((s) => {
          payouts[s.name] = 0;
        });
      }

      Object.keys(payouts).forEach((name) => {
        balances[name].totalEarnings += payouts[name];
      });

      gameweeks.push({
        event: gw,
        scores: gwScores,
        winners: winners.map((w) => w.name),
        payouts,
      });
    }

    // Calculate Final End-of-Season Payout Settlements (Who owes whom)
    const settlements: { from: string; to: string; amount: number }[] = [];
    const debtors = Object.values(balances)
      .filter((b) => b.totalEarnings < 0)
      .map((b) => ({ name: b.name, owes: Math.abs(b.totalEarnings) }));

    const creditors = Object.values(balances)
      .filter((b) => b.totalEarnings > 0)
      .map((b) => ({ name: b.name, receives: b.totalEarnings }));

    debtors.forEach((debtor) => {
      creditors.forEach((creditor) => {
        if (debtor.owes > 0 && creditor.receives > 0) {
          const payment = Math.min(debtor.owes, creditor.receives);
          settlements.push({
            from: debtor.name,
            to: creditor.name,
            amount: payment,
          });
          debtor.owes -= payment;
          creditor.receives -= payment;
        }
      });
    });

    return NextResponse.json({
      currentGW,
      isSeasonComplete: currentGW === 38,
      leaderboard: Object.values(balances).sort((a, b) => b.totalEarnings - a.totalEarnings),
      settlements,
      gameweeks: gameweeks.reverse(),
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch FPL data' }, { status: 500 });
  }
}
