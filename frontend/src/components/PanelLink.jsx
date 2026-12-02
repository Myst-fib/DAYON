import { Link } from "react-router-dom";

const ICONS = {
  back: <path d="m15 18-6-6 6-6" />,
  ticket: (
    <>
      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      <path d="M13 5v2M13 11v2M13 17v2" />
    </>
  ),
};

export default function PanelLink({ to, variant = "ghost", icon = "back", children }) {
  return (
    <Link to={to} className={`panel-btn panel-btn-${variant}`}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"
           stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {ICONS[icon]}
      </svg>
      {children}
    </Link>
  );
}