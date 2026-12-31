// Chỉ dùng khi kiểm thử: xếp ba đội mạnh nhất. Trong game người chơi phải tự xếp
export const filler = ({ arena, listed, bestSquad, SIX, player, ovr }) => function(st, set = 'atk') {
  const A = arena(st); let pool = st.cards.filter(c => !listed(st, c));
  A[set] = A[set].map(() => {
    let sq = bestSquad(st, pool).sq;
    if (!sq) { sq = {}; for (const l of SIX) { const c = pool.filter(c => player(c.pid).lane === l).sort((a, b) => ovr(b) - ovr(a))[0]; if (c) sq[l] = c.id; } }
    const used = Object.values(sq); pool = pool.filter(c => !used.includes(c.id));
    return { ...sq };
  });
};
