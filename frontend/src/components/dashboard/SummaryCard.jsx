
function SummaryCard({ title, amount, icon: Icon, color, description }) {
    return (
        <div className="summary-card">
            <div className="summary-card-top">
                <div
                    className="summary-card-icon"
                    style={{
                        backgroundColor: `${color}20`,
                        color
                    }}
                >
                    {Icon && <Icon size={23} />}
                </div>

                <span>{title}</span>
            </div>

            <h2>{amount}</h2>

            {description && (
                <p>{description}</p>
            )}
        </div>
    );
}

export default SummaryCard;
