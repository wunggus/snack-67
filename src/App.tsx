import { Routes, Route, useLocation } from "react-router-dom";
import React from "react";
import './App.css';

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Shop from "./pages/shop";
import Profile from "./pages/thongtin/profile";
import About from "./pages/About";
import TOS from "./pages/TOS";

// Admin Pages
import Admin from "./pages/admin";
import ProductManager from "./pages/ProductManager";
import OrderList from "./pages/Orderlist"; 
import Stockin from "./pages/Stockin"; 
import Stats from "./pages/Stats";

export default function App() {
  const location = useLocation();
  
  // Ẩn navbar ở các trang này
  const isFullPage = 
    location.pathname === "/shop" || 
    location.pathname.startsWith("/admin") ||
    location.pathname === "/stockin";
    
  return (
    <div>
      <main className={isFullPage ? "full-page" : "with-nav"}>
        <Routes>
          {/* KHÁCH HÀNG */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/about" element={<About />} />
          <Route path="/tos" element={<TOS />} />

          {/* ADMIN */}
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/products" element={<ProductManager />} />
          <Route path="/admin/orders" element={<OrderList />} />
          <Route path="/stockin" element={<Stockin />} />
          <Route path="/admin/stats" element={<Stats />} />
          
          <Route path="*" element={<div style={{textAlign:'center', padding: 50}}>404 - Not Found</div>} />
        </Routes>
      </main>
    </div>
  );
}