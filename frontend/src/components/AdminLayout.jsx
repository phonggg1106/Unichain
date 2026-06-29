import React from 'react';
import { Outlet, Navigate, useNavigate } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminTopbar from './AdminTopbar';

export default function AdminLayout() {
  const navigate = useNavigate();
  const userDataString = localStorage.getItem("adminUser");
  const adminUser = userDataString ? JSON.parse(userDataString) : null;

  // Đá văng ra ngoài nếu không có quyền
  if (!adminUser || adminUser.role !== 'admin') {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <div className="flex h-screen bg-gray-50 font-sans text-gray-900">
      {/* Cột trái: Sidebar */}
      <AdminSidebar />

      {/* Cột phải: Topbar và Nội dung */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminTopbar adminName={adminUser.username} onLogout={() => {
          localStorage.removeItem("adminUser");
          navigate('/admin/login');
        }} />
        
        {/* Nơi hiển thị các trang con (Dashboard, Products...) */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          <Outlet /> 
        </main>
      </div>
    </div>
  );
}