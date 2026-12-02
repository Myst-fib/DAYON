import { Link } from "react-router-dom";
import logo from "../assets/dayon-logo.png";

export default function SplitLayout({ panel, centered = false, children }) {
  return (
    <div className="split">
      <aside className="panel">
        <Link to="/" className="brand" aria-label="Dayon home">
          <img src={logo} alt="Dayon" className="brand-logo" />
        </Link>
        {panel}
      </aside>
      <main className={`content${centered ? " center" : ""}`}>{children}</main>
    </div>
  );
}