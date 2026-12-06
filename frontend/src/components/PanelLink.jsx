import { Link } from "react-router-dom";
import Icon from "./Icon";

export default function PanelLink({ to, variant = "light", icon = "arrow-left", children }) {
  const back = icon === "arrow-left";
  return (
    <Link to={to} className={`btn btn-sm btn-${variant}${back ? " btn-back" : ""}`}>
      <Icon name={icon} size={18} />{children}
    </Link>
  );
}