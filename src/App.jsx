import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Screens/AuthScreen/Login';
import Signup from './Screens/AuthScreen/Signup';
import Homepage from './Screens/HomeScreen/Hompage';
import Details from './Screens/HomeScreen/Details';
import './App.css';
import Cart from './Screens/CartScreen/Cart';
import Catalog from './Screens/CatalogScreen/Catelog';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/home" element={<Homepage />} />
        <Route path="/details/:id" element={<Details />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/catalog" element={<Catalog />} />
      </Routes>
    </Router>
  );
}

export default App;