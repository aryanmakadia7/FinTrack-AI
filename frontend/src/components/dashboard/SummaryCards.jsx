
import {
    Wallet,
    TrendingUp,
    TrendingDown,
    PiggyBank
} from "lucide-react";

const cards = [
    {
        title: "Total Balance",
        amount: "₹0.00",
        description: "Your available balance",
        icon: Wallet,
        color: "blue"
    },
    {
        title: "Total Income",
        amount: "₹0.00",
        description: "Income this month",
        icon: TrendingUp,
        color: "green"
    },
    {
        title: "Total Expenses",
        amount: "₹0.00",
        description: "Expenses this month",
        icon: TrendingDown,
        color: "red"
    },
    {
        title: "Total Savings",
        amount: "₹0.00",
        description: "Your savings this month",
        icon: PiggyBank,
        color: "purple"
    }
];

function SummaryCards() {
    return (
        <div className="summary-grid">
            {cards.map((card) => {
                const Icon = card.icon;

                return (
                    <div className="summary-card" key={card.title}>
                        <div className="summary-card-top">
                            <span>{card.title}</span>

                            <div className={`summary-icon ${card.color}`}>
                                <Icon size={21} />
                            </div>
                        </div>

                        <h2>{card.amount}</h2>
                        <p>{card.description}</p>
                    </div>
                );
            })}
        </div>
    );
}

export default SummaryCards;
