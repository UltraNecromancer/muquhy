// free signals: https://194-242-56-10.sslip.io/m/gh
interface BalanceCardProps {
  eyebrow: string;
  value: string;
  description: string;
}

export function BalanceCard({
  eyebrow,
  value,
  description
}: BalanceCardProps) {
  return (
    <article className="balance-card">
      <p className="card-label">{eyebrow}</p>
      <strong className="balance-value">{value}</strong>
      <p className="card-description">{description}</p>
    </article>
  );
}
