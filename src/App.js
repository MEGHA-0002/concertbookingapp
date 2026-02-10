import React, { useState } from "react";
import axios from "axios";
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [concerts, setConcerts] = useState([]);
  const [bookings, setBookings] = useState([]);

  const handleAuth = async (e) => {
    e.preventDefault();

    if (isLogin) {
      try {
        const response = await axios.post(
          "http://127.0.0.1:8000/api/login/",
          { username, password }
        );

        localStorage.setItem("token", response.data.access);
        setLoggedIn(true);
        fetchConcerts();

      } catch {
        alert("Invalid credentials");
      }
    } else {
      try {
        await axios.post(
          "http://127.0.0.1:8000/api/register/",
          { username, password }
        );

        alert("Account created! Please login.");
        setIsLogin(true);

      } catch (error) {
        alert(error.response?.data?.error || "Signup failed");
      }
    }
  };

  const fetchConcerts = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://127.0.0.1:8000/api/concerts/",
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setConcerts(response.data);

    } catch {
      alert("Failed to fetch concerts");
    }
  };

  const bookTicket = async (concertId) => {
    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://127.0.0.1:8000/api/book/",
        {
          concert: concertId,
          tickets_booked: 1,
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      alert("Ticket booked!");
      fetchBookings();

    } catch {
      alert("Booking failed");
    }
  };

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://127.0.0.1:8000/api/my-bookings/",
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setBookings(response.data);

    } catch {
      alert("Failed to fetch bookings");
    }
  };

  const cancelBooking = async (bookingId) => {
    try {
      const token = localStorage.getItem("token");

      await axios.delete(
        `http://127.0.0.1:8000/api/cancel-booking/${bookingId}/`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      alert("Booking cancelled!");
      fetchBookings();

    } catch {
      alert("Cancel failed");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setLoggedIn(false);
    setConcerts([]);
    setBookings([]);
  };

  if (!loggedIn) {
    return (
      <div className="container d-flex justify-content-center align-items-center vh-100 bg-light">
        <div className="card shadow p-4" style={{ width: "350px" }}>
          <h4 className="text-center mb-3">
            {isLogin ? "User Login" : "Create Account"}
          </h4>

          <form onSubmit={handleAuth}>
            <input
              type="text"
              className="form-control mb-3"
              placeholder="Username"
              onChange={(e) => setUsername(e.target.value)}
            />

            <input
              type="password"
              className="form-control mb-3"
              placeholder="Password"
              onChange={(e) => setPassword(e.target.value)}
            />

            <button className="btn btn-dark w-100">
              {isLogin ? "Login" : "Sign Up"}
            </button>
          </form>

          <div className="text-center mt-3">
            {isLogin ? (
              <>
                Don't have an account?{" "}
                <span
                  style={{ color: "blue", cursor: "pointer" }}
                  onClick={() => setIsLogin(false)}
                >
                  Sign up
                </span>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <span
                  style={{ color: "blue", cursor: "pointer" }}
                  onClick={() => setIsLogin(true)}
                >
                  Login
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between">
        <h3>Welcome, {username}</h3>
        <button className="btn btn-danger" onClick={logout}>
          Logout
        </button>
      </div>

      <hr />

      <h4>Available Concerts</h4>
      <ul className="list-group mb-4">
        {concerts.map((concert) => (
          <li key={concert.id} className="list-group-item d-flex justify-content-between">
            {concert.name} - ₹{concert.ticket_price}
            <button
              className="btn btn-primary btn-sm"
              onClick={() => bookTicket(concert.id)}
            >
              Book
            </button>
          </li>
        ))}
      </ul>

      <button className="btn btn-secondary mb-3" onClick={fetchBookings}>
        My Bookings
      </button>

      <ul className="list-group">
        {bookings.map((booking) => (
          <li key={booking.id} className="list-group-item d-flex justify-content-between">
            Concert ID: {booking.concert} | Tickets: {booking.tickets_booked}
            <button
              className="btn btn-danger btn-sm"
              onClick={() => cancelBooking(booking.id)}
            >
              Cancel
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
