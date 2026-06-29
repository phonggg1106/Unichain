import React from 'react';
import { NavLink } from 'react-router-dom';

export default function AdminSidebar() {
  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col hidden md:flex">
      <div className="h-16 flex items-center justify-center border-b border-gray-800">
        <h1 className="text-xl font-bold tracking-widest text-blue-400">UNICHAIN ADMIN</h1>
      </div>
      
      <nav className="flex-1 px-4 py-6 space-y-2">
        <NavLink 
          to="/admin" 
          end // 'end' để chỉ match chính xác đường dẫn /admin
          className={({ isActive }) => 
            `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              isActive ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`
          }
        >
          <span>📊</span> Bảng điều khiển
        </NavLink>

        <NavLink 
          to="/admin/products" 
          className={({ isActive }) => 
            `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              isActive ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`
          }
        >
          <span>📦</span> Quản lý Sản phẩm
        </NavLink>

        <NavLink 
          to="/admin/orders" 
          className={({ isActive }) => 
            `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              isActive ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`
          }
        >
          <span>🧾</span> Quản lý Giao dịch
        </NavLink>

        <NavLink 
          to="/admin/users" 
          className={({ isActive }) => 
            `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              isActive ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            }`
          }
        >
          <span>👥</span> Quản lý Người dùng
        </NavLink>
      </nav>
      
      <div className="p-4 border-t border-gray-800 text-xs text-gray-500 text-center">
        © 2026 UniChain Market
      </div>
    </aside>
  );
}