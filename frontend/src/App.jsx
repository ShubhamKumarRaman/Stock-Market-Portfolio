import React, { useEffect, useState } from 'react'
import {
  BrowserRouter as Router,
  Routes,
  Route,
  NavLink,
} from "react-router-dom";

const Stocks = ({ addToWatchList }) => {
  const [stocks, setStocks] = useState([]);

  useEffect(() => {
    fetch('http://localhost:8080/api/stocks')
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(data => setStocks(data))
      .catch(error => console.error("Error fetching stocks:", error));
  }, []);

  console.log(stocks, "Stocksdata");

  const getRandomColor = () => {
    const colors = ["#ff0000", "#00ff00"];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  return (
    <div className='App'>
      <h1>Stock Market Portfolio</h1>
      <h2>Stocks</h2>
      <ul>
        {stocks.map(stock => (
          <li key={stock.symbol}>
            {stock.company} ({stock.symbol}) -
            <span style={{ color: getRandomColor() }}>
              ${stock.initial_price}
            </span>
            <button onClick={() => addToWatchList(stock)}>
              Add to My WatchList
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

// Renamed to match usage (or change usage to WatchList)
const Watchlist = ({ watchlist }) => {
  const getRandomColor = () => {
    const colors = ['#ff0000', '#00ff00'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  return (
    <div className='App'>
      <h1>Stock Market Portfolio</h1>
      <h2>My Watchlist</h2>
      <ul>
        {watchlist.map(stock => (
          <li key={stock.symbol}>
            {stock.company} ({stock.symbol}) -
            <span style={{ color: getRandomColor() }}>
              ${stock.initial_price}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const App = () => {
  const [watchlist, setWatchlist] = useState([]);

  const addToWatchList = (stock) => {
    // Prevent duplicates
    setWatchlist(prev => {
      if (prev.some(s => s.symbol === stock.symbol)) return prev;
      return [...prev, stock];
    });

    // If you intended to persist, backend currently expects /api/stocks; adjust when /api/watchlist exists
    fetch('http://localhost:8080/api/stocks', {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(stock),
    })
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          console.error("Server error:", data.error);
          return;
        }
        // Optional: feedback
        // alert("Saved");
      })
      .catch(error => console.error("Error saving stock:", error));
  };

  return (
    <Router>
      <nav>
        <NavLink to="/stocks">Stocks</NavLink>{" | "}
        <NavLink to="/watchlist">Watchlist</NavLink>
      </nav>
      <Routes>
        <Route path='/' element={<Stocks addToWatchList={addToWatchList} />} />
        <Route path='/stocks' element={<Stocks addToWatchList={addToWatchList} />} />
        <Route path='/watchlist' element={<Watchlist watchlist={watchlist} />} />
      </Routes>
    </Router>
  );
};

export default App
