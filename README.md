# FinTrack AI 💰

### AI-Powered Personal Finance Management System

FinTrack AI is a personal finance management application designed to help users track income and expenses, manage budgets, monitor savings goals, and understand their financial habits through analytics and machine learning.

The project combines a modern React frontend, a FastAPI backend, PostgreSQL database, and machine learning features to provide a centralized financial management experience.

---

## ✨ Features

- **User Authentication** – Secure registration, login, and JWT-based authentication.
- **Dashboard** – View financial summaries and recent transactions.
- **Transaction Management** – Track income and expenses.
- **Category Management** – Organize transactions into categories.
- **Budget Management** – Create budgets and monitor spending.
- **Savings Goals** – Set and track financial goals.
- **Recurring Transactions** – Manage regular income and expenses.
- **Subscription Tracking** – Keep track of recurring subscriptions.
- **Notifications** – Receive budget alerts and subscription reminders.
- **Financial Analytics** – Visualize income, expenses, and spending patterns.
- **Reports** – Generate financial reports.
- **CSV Import and Export** – Manage transaction data using CSV files.
- **AI Assistant** – Get assistance with understanding financial information.
- **Machine Learning Insights** – Explore expense predictions, category analysis, and anomaly detection.
- **Dark Mode** – Switch between light and dark themes.

---

## 🛠️ Tech Stack

| Component | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | CSS, Tailwind CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database Migrations | Alembic |
| Authentication | JWT |
| Data Visualization | Recharts |
| Machine Learning | Python, Pandas, Scikit-learn |
| Background Tasks | APScheduler |
| Version Control | Git, GitHub |

---

## 📁 Project Structure

```text
FinTrack-AI/
│
├── backend/
│   └── app/
│       ├── api/
│       ├── core/
│       ├── models/
│       ├── schemas/
│       └── services/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       └── utils/
│
├── ml/
│   ├── anomaly_detection.py
│   ├── expense_prediction.py
│   ├── model_loader.py
│   └── train_category_model.py
│
├── migrations/
│   └── versions/
│
├── .env.example
├── .gitignore
├── alembic.ini
└── README.md
```

---

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/aryanmakadia7/FinTrack-AI.git
cd FinTrack-AI
```

### 2. Backend Setup

Create and activate a Python virtual environment:

**Windows:**

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

Install backend dependencies:

```bash
pip install -r backend/requirements.txt
```

### 3. Database Configuration

Install PostgreSQL and create a database named:

```sql
CREATE DATABASE fintrack_ai;
```

Configure your database connection and other required environment variables using the provided `.env.example` file.

Create your local `.env` file:

```powershell
Copy-Item .env.example .env
```

Update `.env` with your own configuration. Never upload your actual `.env` file or database credentials to GitHub.

### 4. Run Database Migrations

```bash
alembic upgrade head
```

### 5. Start the Backend

From the project root:

```bash
python -m uvicorn backend.app.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 6. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory if required by your configuration:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## 💱 Currency and Localization

- Default currency: Indian Rupee (INR ₹)
- Timezone: Asia/Kolkata
- Number formatting: Indian numbering system

---

## 🚀 Future Improvements

- More advanced machine learning predictions.
- Improved financial forecasting.
- Enhanced data visualization.
- Additional financial insights and recommendations.
- Deployment to a cloud platform.

---

## 👨‍💻 Author

**Aryan Makadia**

B.Tech – Artificial Intelligence and Machine Learning

Symbiosis Institute of Technology, Pune

- GitHub: [@aryanmakadia7](https://github.com/aryanmakadia7)

---

## 📄 License

This project is currently available for educational and portfolio purposes. A formal open-source license can be added separately.

---

⭐ If you find this project interesting, consider giving the repository a star!

## 📸 Project Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Transactions
![Transactions](screenshots/transactions.png)

### Budgets
![Budgets](screenshots/budgets.png)

### Savings Goals
![Savings Goals](screenshots/savings-goals.png)

### Analytics
![Analytics](screenshots/analytics.png)

### AI Assistant
![AI Assistant](screenshots/ai-assistant.png)

### ML Insights
![ML Insights](screenshots/ml-insights.png)
