interface TopbarProps {
  title: string;
  breadcrumb?: string;
  breadcrumbHighlight?: string;
  children?: React.ReactNode;
}

export function Topbar({ title, breadcrumb, breadcrumbHighlight, children }: TopbarProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <div>
          <h2>{title}</h2>
          {breadcrumb && (
            <div className="breadcrumb">
              {breadcrumb} {breadcrumbHighlight && <span>{breadcrumbHighlight}</span>}
            </div>
          )}
        </div>
      </div>
      <div className="topbar-right">
        {children}
      </div>
    </header>
  );
}
