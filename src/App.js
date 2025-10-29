import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Orders from './pages/Orders';
import './App.css';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      const parsedUser = JSON.parse(userInfo);
      
      // Verificar que sea admin
      if (parsedUser.isAdmin) {
        setUser(parsedUser);
      } else {
        // Si no es admin, redirigir a la tienda
        window.location.href = 'http://localhost:3000';
      }
    }
  }, []);

  const logout = () => {
    localStorage.removeItem('userInfo');
    setUser(null);
  };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={
          user ? <Navigate to="/" /> : <Login setUser={setUser} />
        } />
        <Route path="/" element={
          user ? <Dashboard user={user} logout={logout} /> : <Navigate to="/login" />
        } />
        <Route path="/products" element={
          user ? <Products user={user} logout={logout} /> : <Navigate to="/login" />
        } />
        <Route path="/orders" element={
          user ? <Orders user={user} logout={logout} /> : <Navigate to="/login" />
        } />
      </Routes>
    </Router>
  );
}

export default App;
