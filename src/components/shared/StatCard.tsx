interface StatCardProps {
  icon: string;
  iconBg: string;
  iconColor: string;
  value: string;
  label: string;
  change?: { value: string; up: boolean };
  onClick?: () => void;
}

export function StatCard({ icon, iconBg, iconColor, value, label, change, onClick }: StatCardProps) {
  return (
    <div className="stat-card" onClick={onClick}>
      <div className="stat-header">
        <div className="stat-icon" style={{ background: iconBg, color: iconColor }}>
          <i className={icon} />
        </div>
        {change && (
          <span className={`stat-change ${change.up ? 'up' : 'down'}`}>
            {change.up ? '▲' : '▼'} {change.value}
          </span>
        )}
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}
