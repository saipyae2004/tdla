export default function DonutChart({ data, size = 160 }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  if (total === 0) return <svg width={size} height={size} />;

  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.36;
  const stroke = size * 0.14;
  const toRad = (deg) => (deg * Math.PI) / 180;

  const starts = data.reduce((acc, _, i) => {
    if (i === 0) return [-90];
    const prevAngle = (data[i - 1].value / total) * 360;
    return [...acc, acc[i - 1] + prevAngle];
  }, []);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f0efe9" strokeWidth={stroke} />
      {data.map((d, i) => {
        const start = starts[i];
        const angle = (d.value / total) * 360;
        const x1 = cx + r * Math.cos(toRad(start));
        const y1 = cy + r * Math.sin(toRad(start));
        const x2 = cx + r * Math.cos(toRad(start + angle - 0.5));
        const y2 = cy + r * Math.sin(toRad(start + angle - 0.5));
        const largeArc = angle > 180 ? 1 : 0;
        return (
          <path
            key={i}
            d={`M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`}
            fill="none"
            stroke={d.color}
            strokeWidth={stroke}
          />
        );
      })}
    </svg>
  );
}
