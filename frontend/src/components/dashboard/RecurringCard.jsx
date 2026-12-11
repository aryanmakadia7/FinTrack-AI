function RecurringCard({ item, onToggle, onDelete }) {
  const isActive = item.is_active;

  const formatAmount = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount));

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
  };

  return (
    <div className="recurring-card">
      <div className="recurring-card-header">
        <div>
          <h3>{item.description}</h3>
          <p>{item.transaction_type}</p>
        </div>

        <span className={isActive ? "status-active" : "status-paused"}>
          {isActive ? "Active" : "Paused"}
        </span>
      </div>

      <h2>{formatAmount(item.amount)}</h2>

      <div className="recurring-details">
        <p>
          <strong>Frequency:</strong> {item.frequency}
        </p>
        <p>
          <strong>Next due:</strong> {formatDate(item.next_due_date)}
        </p>
        <p>
          <strong>End date:</strong> {formatDate(item.end_date)}
        </p>
      </div>

      <div className="recurring-actions">
        <button onClick={() => onToggle(item)}>
          {isActive ? "Pause" : "Resume"}
        </button>

        <button
          className="delete-button"
          onClick={() => onDelete(item.id)}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default RecurringCard;