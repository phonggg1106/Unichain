import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// =====================================
// IMPORT LAYOUTS
// =====================================
import MainLayout from './layouts/MainLayout';
import AdminLayout from './components/AdminLayout'; // Sửa lại đường dẫn nếu cần

// =====================================
// IMPORT CÁC TRANG CỦA USER
// =====================================
import Login from './pages/Login'; 
import Products from './pages/Products';
import PostProduct from './pages/PostProduct';
import ProductDetail from './pages/ProductDetail';
import Orders from './pages/Orders'; 
import SellerOrders from './pages/SellerOrders';
import RemoveProduct from './pages/RemoveProduct';
import TxDetail from './pages/TxDetail';

// =====================================
// IMPORT CÁC TRANG CỦA ADMIN
// =====================================
import AdminLogin from './pages/admin/AdminLogin';       // Đừng quên import trang này
import Dashboard from './pages/admin/Dashboard';           // Chữa lỗi "Dashboard is not defined"
import ProductsManage from './pages/admin/ProductsManage'; // Chữa lỗi "ProductsManage is not defined"
import OrdersManage from './pages/admin/OrdersManage';
import UsersManage from './pages/admin/UsersManage';
import Home from './pages/Home';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        
        {/* ===================================== */}
        {/* KHU VỰC CỦA NGƯỜI DÙNG                */}
        {/* ===================================== */}
        <Route path="/" element={<Login />} /> 
        
        <Route path="/shop" element={<MainLayout />}>
          <Route index element={<Home />} /> 
          <Route path="products" element={<Products />} />
          <Route path="post" element={<PostProduct />} />
          <Route path="product/:id" element={<ProductDetail />} />
          <Route path="orders" element={<Orders />} />
          <Route path="product/:id/remove" element={<RemoveProduct />} />
          <Route path="seller/orders" element={<SellerOrders />} />
        </Route>
        

        <Route path="/tx/:hash" element={<TxDetail />} />

        {/* ===================================== */}
        {/* KHU VỰC CỦA ADMIN                     */}
        {/* ===================================== */}
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} /> 
          <Route path="products" element={<ProductsManage />} />
          <Route path="orders" element={<OrdersManage />} />
          <Route path="users" element={<UsersManage />} />
        </Route>

      </Routes>
    </BrowserRouter>
  );
}