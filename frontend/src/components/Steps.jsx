export default function Steps({ items, className = "" }) {
  return (
    <ol className={`steps ${className}`.trim()}>
      {items.map((text, i) => (
        <li key={text}>
          <span className="step-num">{i + 1}</span>
          {text}
        </li>
      ))}
    </ol>
  );
}