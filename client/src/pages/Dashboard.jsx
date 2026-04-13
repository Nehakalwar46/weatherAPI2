import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [question, setQuestion] = useState("");
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);

 
  useEffect(() => {
    if (!localStorage.getItem("isLoggedIn")) {
      navigate("/login");
    }
  }, [navigate]);

  const getRandomQuestion = async () => {
    
      const res = await axios.get("http://localhost:5000/random-question");
      setQuestion(res.data.question);
     
  };

  const getWeather = async () => {
    if (!city.trim()) {
      alert("Please enter a city name");
      return;
    }

    try {
      const res = await axios.get(
        `http://localhost:5000/weather/${city}`
      );
      setWeather(res.data);
    } catch (err) {
      alert("City not found or invalid name");
      setWeather(null);
    }
  };

  const logout = () => {
    localStorage.removeItem("isLoggedIn");
    navigate("/login");
  };

  return (
  <div className="dashboard-container">
    <div className="dashboard-box">
      <div className="dashboard-header">
        <h2>Dashboard</h2>
        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      </div>

     
      <div className="card">
        <h3>Random Question Generator</h3>
        <button onClick={getRandomQuestion}>
          Get Random Question
        </button>
        <p className="output-text">{question}</p>
      </div>

      {/* Weather Checker */}
      <div className="card">
        <h3>Weather Checker</h3>
        <div className="weather-input">
          <input
            type="text"
            placeholder="Enter city name"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <button onClick={getWeather}>
            Check Weather
          </button>
        </div>

        {weather && (
          <div className="weather-result">
            <p><b>City:</b> {weather.city}</p>
            <p><b>Temperature:</b> {weather.temperature}°C</p>
            <p><b>Condition:</b> {weather.condition}</p>
          </div>
        )}
      </div>
    </div>
  </div>
);
}

export default Dashboard;
