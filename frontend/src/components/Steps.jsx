export default function Steps({ items }) {
  return (
    <ol className="steps">
      {items.map((text, i) => (
        <li key={text}>
          <span className="step-num">{i + 1}</span>
          {text}
        </li>
      ))}
    </ol>
  );
}