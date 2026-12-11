
import CategoryPrediction from "../components/dashboard/CategoryPrediction";
import ExpensePrediction from "../components/dashboard/ExpensePrediction";
import AnomalyDetection from "../components/dashboard/AnamolyDetection";
import "./MLInsights.css";

function MLInsights() {
    return (
        <div className="page-content ml-insights-page">
            <div className="ml-heading">
                <h1 className="page-title">AI & ML Insights</h1>
                <p className="page-subtitle">
                    Use machine learning to understand and predict your
                    financial activity.
                </p>
            </div>

            <div className="ml-features-grid">
                <CategoryPrediction />
                <ExpensePrediction />
                <AnomalyDetection />
            </div>
        </div>
    );
}

export default MLInsights;
