import Icon from "./Icon";

export default function PageTitle({ icon, title, sub, children }) {
  return (
    <header className="page-head">
      <div className="page-head-main">
        {icon && <span className="icon-chip lg tone-teal"><Icon name={icon} size={24} /></span>}
        <div>
          <h1 className="page-head-title">{title}</h1>
          {sub && <p className="page-head-sub">{sub}</p>}
        </div>
      </div>
      {children && <div className="page-head-actions">{children}</div>}
    </header>
  );
}