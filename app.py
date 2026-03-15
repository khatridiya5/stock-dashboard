from flask import Flask, render_template, jsonify, request
import requests

app = Flask(__name__)

YAHOO_BASE = "https://query1.finance.yahoo.com/v8/finance/chart"

def fetch_yahoo(ticker, interval="1d", range_="1d"):
    url = f"{YAHOO_BASE}/{ticker}?interval={interval}&range={range_}"
    headers = {"User-Agent": "Mozilla/5.0"}
    response = requests.get(url, headers=headers, timeout=10)
    response.raise_for_status()
    return response.json()

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/quote/<ticker>")
def get_quote(ticker):
    try:
        data = fetch_yahoo(ticker.upper())
        result = data["chart"]["result"][0]
        meta = result["meta"]
        
        quote = {
            "ticker": ticker.upper(),
            "name": meta.get("longName") or meta.get("shortName") or ticker.upper(),
            "exchange": meta.get("exchangeName", ""),
            "currency": meta.get("currency", "USD"),
            "price": round(meta.get("regularMarketPrice", 0), 2),
            "prev_close": round(meta.get("chartPreviousClose") or meta.get("previousClose", 0), 2),
            "open": round(meta.get("regularMarketOpen", 0), 2),
            "day_high": round(meta.get("regularMarketDayHigh", 0), 2),
            "day_low": round(meta.get("regularMarketDayLow", 0), 2),
            "week52_high": round(meta.get("fiftyTwoWeekHigh", 0), 2),
            "week52_low": round(meta.get("fiftyTwoWeekLow", 0), 2),
            "market_cap": meta.get("marketCap"),
            "volume": meta.get("regularMarketVolume"),
        }

        change = quote["price"] - quote["prev_close"]
        change_pct = (change / quote["prev_close"]) * 100 if quote["prev_close"] else 0
        quote["change"] = round(change, 2)
        quote["change_pct"] = round(change_pct, 2)

        return jsonify({"success": True, "data": quote})

    except requests.exceptions.HTTPError as e:
        return jsonify({"success": False, "error": f"Ticker '{ticker}' not found."}), 404
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/history/<ticker>")
def get_history(ticker):
    range_ = request.args.get("range", "1mo")
    interval_map = {"1mo": "1d", "3mo": "1d", "6mo": "1wk", "1y": "1wk"}
    interval = interval_map.get(range_, "1d")

    try:
        data = fetch_yahoo(ticker.upper(), interval=interval, range_=range_)
        result = data["chart"]["result"][0]
        timestamps = result.get("timestamp", [])
        closes = result["indicators"]["quote"][0].get("close", [])

        history = []
        for ts, price in zip(timestamps, closes):
            if price is not None:
                from datetime import datetime
                history.append({
                    "date": datetime.utcfromtimestamp(ts).strftime("%b %d"),
                    "price": round(price, 2)
                })

        return jsonify({"success": True, "data": history})

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True)



