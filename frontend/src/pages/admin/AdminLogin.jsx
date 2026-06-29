import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://127.0.0.1:8000/admin-login', {
        username,
        password
      });

      // Lưu thông tin admin vào localStorage (tách biệt với user bình thường)
      localStorage.setItem("adminUser", JSON.stringify(res.data));
      
      // Chuyển hướng thẳng vào trang Dashboard của Admin
      navigate('/admin');
      
    } catch (err) {
      setError(err.response?.data?.detail || "Lỗi kết nối máy chủ");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      <div className="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-gray-900">UniChain Portal</h2>
          <p className="text-gray-500 mt-2">Hệ thống quản trị nội bộ</p>
        </div>

        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4 font-bold text-center">{error}</div>}

        <form onSubmit={handleAdminLogin} className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Tài khoản quản trị</label>
            <input 
              type="text" 
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              required 
              onChange={(e) => setUsername(e.target.value)} 
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Mật khẩu</label>
            <input 
              type="password" 
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              required 
              onChange={(e) => setPassword(e.target.value)} 
            />
          </div>
          <button type="submit" className="w-full bg-blue-700 text-white font-bold py-3 rounded-lg hover:bg-blue-800 transition-all shadow-lg mt-2">
            Đăng nhập hệ thống
          </button>
        </form>
      </div>
    </div>
  );
}