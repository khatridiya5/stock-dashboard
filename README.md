# StockPulse — Stock Price Dashboard

A Python Flask web app that fetches live stock data from Yahoo Finance and displays it in a clean dashboard with charts.

## Features
- Live stock price, change, open/high/low/volume
- 52-week high/low and market cap
- Interactive price history chart (1M, 3M, 6M, 1Y)
- Search any US stock ticker
- Quick-access buttons for popular stocks

## Tech Stack
- **Backend**: Python, Flask, Requests
- **Frontend**: HTML, CSS, JavaScript, Chart.js
- **Data**: Yahoo Finance API (free, no API key needed)

## Setup & Run

### 1. Clone / download the project
```bash
cd stock_dashboard
```

### 2. Create a virtual environment
```bash
python -m venv venv
source venv/bin/activate        # Mac/Linux
venv\Scripts\activate           # Windows
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Run the app
```bash
python app.py
```

### 5. Open in browser
```
http://127.0.0.1:5000
```

## Project Structure
```
stock_dashboard/
├── app.py                  # Flask backend + API routes
├── requirements.txt        # Python dependencies
├── templates/
│   └── index.html          # Frontend HTML
└── static/
    ├── css/
    │   └── style.css       # Styles
    └── js/
        └── main.js         # Frontend logic + Chart.js
```

## API Endpoints
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Main dashboard page |
| `/api/quote/<ticker>` | GET | Live quote data |
| `/api/history/<ticker>?range=1mo` | GET | Price history |

## Resume Description
> Built a full-stack stock price dashboard using Python Flask and the Yahoo Finance API. The app fetches real-time stock data, renders interactive price history charts with Chart.js, and exposes a clean REST API. Deployed locally with Flask's development server.
