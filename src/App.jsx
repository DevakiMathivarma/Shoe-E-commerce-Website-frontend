import React from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer"; 
import About from "./pages/About";
import Contact from "./pages/Contact";
import Auth from "./pages/Auth";
import ProductsPage from "./pages/ProductsPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import ProductDetail from "./pages/ProductDetail";
import OrdersPage from "./pages/OrdersPage";
import OrderComplete from "./pages/OrderComplete";
import OrderTrack from "./pages/OrderTrack";
import Home from "./pages/Home";

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
       <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />    
      <Route path="/contact" element={<Contact />} />
     <Route path="/auth" element={<Auth />} />
      <Route path="/products" element={<ProductsPage />} />
       <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} /> 
        <Route path="/product/:id" element={<ProductDetail />} />
       
         <Route path="/orders" element={<OrdersPage/>} />
        <Route path="/order/complete/:orderId" element={<OrderComplete/>} />
        <Route path="/order/track/:orderId" element={<OrderTrack/>} />
      </Routes>
        <Footer />
    </>
  );
}
