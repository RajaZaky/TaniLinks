interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: string;
}

export function Card({ children, className = '', padding }: CardProps) {
  return (
    <div className={`card ${className}`} style={padding ? { padding } : undefined}>
      {children}
    </div>
  );
}

interface CardHeaderProps {
  title: string;
  icon?: string;
  action?: { label: string; onClick: () => void };
}

export function CardHeader({ title, icon, action }: CardHeaderProps) {
  return (
    <div className="card-header">
      <h3>
        {icon && <i className={icon} style={{ color: 'var(--primary)', marginRight: 8 }} />}
        {title}
      </h3>
      {action && (
        <span className="card-action" onClick={action.onClick}>
          {action.label}
        </span>
      )}
    </div>
  );
}
