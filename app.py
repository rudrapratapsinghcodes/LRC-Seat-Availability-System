
from flask import Flask, render_template

app = Flask(__name__)


# 1. Homepage
@app.route("/")
def home():
    return render_template("index.html")


# 2. Floor selection
@app.route("/floors")
def floors():
    return render_template("floors.html")


# 3. View seats
@app.route("/seats")
def seats():
    return render_template("seats.html")


# 4. Booking confirmation
@app.route("/confirmation")
def confirmation():
    return render_template("confirmation.html")


# 5. My bookings
@app.route("/my-bookings")
def my_bookings():
    return render_template("dashboard.html")


if __name__ == "__main__":
    app.run(debug=True)
