const line = { pathLength: 1 };
const SHAPES = {
  reach: <><circle className="draw" {...line} cx="100" cy="66" r="16" /><circle className="draw d2 soft" {...line} cx="100" cy="66" r="36" /><circle className="draw d3 soft" {...line} cx="100" cy="66" r="57" /><circle className="dot pulse" cx="100" cy="66" r="5" /></>,
  layers: <><path className="draw" {...line} d="M100 18 168 48 100 78 32 48Z" /><path className="draw d2 soft" {...line} d="M32 68 100 98 168 68" /><path className="draw d3 soft" {...line} d="M32 88 100 118 168 88" /><circle className="dot pulse" cx="100" cy="48" r="5" /></>,
  route: <><path className="draw" {...line} d="M24 104C62 104 52 32 94 32S118 96 150 92 176 60 176 34" /><circle className="draw d2 soft" {...line} cx="24" cy="104" r="9" /><circle className="draw d2 soft" {...line} cx="94" cy="32" r="9" /><circle className="draw d3 soft" {...line} cx="176" cy="26" r="9" /><circle className="dot pulse" cx="176" cy="26" r="4.5" /></>,
  balance: <><path className="draw" {...line} d="M40 22C70 66 104 92 168 106" /><path className="draw d2" {...line} d="M40 108C92 98 132 72 162 22" /><path className="draw d3 soft" {...line} d="M24 12V120H182" /><circle className="dot pulse" cx="110" cy="80" r="5.5" /></>,
  trend: <><path className="draw" {...line} d="M22 106C62 96 84 70 112 62S158 34 180 20" />{[[40, 84], [66, 104], [82, 58], [112, 84], [132, 36], [156, 58]].map(([x, y]) => <circle key={x} className="dot soft" cx={x} cy={y} r="4" />)}<circle className="dot pulse" cx="180" cy="20" r="5" /></>
};
export default function Motif({ name }) {
  return <svg className="motif" viewBox="0 0 200 130" aria-hidden="true">{SHAPES[name]}</svg>;
}
