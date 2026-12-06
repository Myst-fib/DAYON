import { Link } from "react-router-dom";
import Icon from "./Icon";

export default function BackLink({ to, children = "All events" }) {
  return (
    <Link to={to} className="btn btn-sm btn-secondary btn-back">
      <Icon name="arrow-left" size={18} />{children}
    </Link>
  );
}