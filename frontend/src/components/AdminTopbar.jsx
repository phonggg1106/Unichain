import React from 'react';

export default function AdminTopbar({ adminName, onLogout }) {
  return (
    <header className="h-16 bg-white shadow-sm border-b border-gray-200 flex items-center justify-between px-6 z-10">
      <div className="flex items-center">
        {/* Nút toggle menu cho mobile (nếu bạn muốn làm responsive sau này) */}
        <button className="md:hidden text-gray-500 hover:text-gray-700 focus:outline-none">
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <span className="font-semibold text-gray-700 ml-4 md:ml-0">Khu vực Quản trị</span>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
            {adminName ? adminName.charAt(0).toUpperCase() : 'A'}
          </div>
          <span className="text-sm font-medium text-gray-700 hidden sm:block">
            Xin chào, <span className="font-bold">{adminName}</span>
          </span>
        </div>
        
        <div className="h-6 w-px bg-gray-300"></div>
        
        <button 
          onClick={onLogout}
          className="text-sm font-bold text-red-600 hover:text-red-800 transition-colors"
        >
          Đăng xuất
        </button>
      </div>
    </header>
  );
}