import Icon from "./Icon";

export default function Badge({ tone = "neutral", icon, dot = false, children }) {
  return (
    <span className={`badge tone-${tone}`}>
      {dot && <span className="badge-dot" aria-hidden="true" />}
      {icon && <Icon name={icon} size={14} />}
      {children}
    </span>
  );
}