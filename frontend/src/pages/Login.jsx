import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Login() {
  const navigate = useNavigate();
  
  // Trạng thái chuyển đổi giữa Login và Register
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  // Dữ liệu form
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isRegister) {
        // GỌI API ĐĂNG KÝ
        await axios.post("http://localhost:8000/register", {
          username: formData.username,
          password: formData.password,
          email: formData.email
        });
        alert("Đăng ký thành công! Vui lòng đăng nhập.");
        setIsRegister(false); // Chuyển về màn hình đăng nhập
        setFormData({ ...formData, password: '' }); // Xóa password đi cho an toàn
      } else {
        // GỌI API ĐĂNG NHẬP
        const res = await axios.post("http://localhost:8000/login", {
          username: formData.username,
          password: formData.password
        });
        alert(`Chào mừng ${res.data.username}!`);
        // Lưu thông tin user vào localStorage để các trang khác biết là đã đăng nhập
        localStorage.setItem("user", JSON.stringify(res.data));
        navigate('/shop/products');
      }
    } catch (error) {
      // Xử lý lỗi từ Backend trả về
      const errorMsg = error.response?.data?.detail || "Có lỗi xảy ra kết nối với Server!";
      alert("Lỗi: " + errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-slate-100 overflow-hidden p-8 sm:p-10">
        
        {/* Header (Chuẩn Clean UI) */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-slate-900 rounded-2xl mb-5 shadow-sm">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
          </div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">UniChain</h2>
          <p className="text-slate-500 text-sm font-medium">
            {isRegister ? "Tạo tài khoản mới để bắt đầu" : "Đăng nhập hệ thống mua bán"}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Field: Username */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Tên đăng nhập</label>
            <input 
              type="text" name="username" required 
              value={formData.username} onChange={handleChange}
              className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-slate-400 font-medium text-slate-900 transition-colors placeholder:text-slate-400" 
              placeholder="Ví dụ: sinhvienit" 
            />
          </div>

          {/* Field: Email (Chỉ hiện khi Đăng ký) */}
          {isRegister && (
            <div className="animate-fade-in">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Email liên hệ</label>
              <input 
                type="email" name="email" required={isRegister}
                value={formData.email} onChange={handleChange}
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-slate-400 font-medium text-slate-900 transition-colors placeholder:text-slate-400" 
                placeholder="name@student.edu.vn" 
              />
            </div>
          )}

          {/* Field: Password */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Mật khẩu</label>
            <input 
              type="password" name="password" required 
              value={formData.password} onChange={handleChange}
              className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-slate-400 font-medium text-slate-900 transition-colors placeholder:text-slate-400" 
              placeholder="••••••••" 
            />
          </div>

          {/* Nút Submit */}
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 px-4 rounded-xl text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4 flex justify-center items-center gap-2"
          >
            {loading && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>}
            {loading ? "Đang xử lý..." : (isRegister ? "Đăng ký tài khoản" : "Đăng nhập")}
          </button>
        </form>

        {/* Toggle Đăng nhập / Đăng ký */}
        <div className="mt-8 text-center border-t border-slate-100 pt-6">
          <p className="text-slate-500 text-sm font-medium">
            {isRegister ? "Đã có tài khoản?" : "Bạn chưa có tài khoản?"}{" "}
            <button 
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setFormData({ username: '', password: '', email: '' }); // Reset form khi chuyển đổi
              }} 
              className="text-slate-900 font-bold hover:underline underline-offset-4"
            >
              {isRegister ? "Đăng nhập ngay" : "Tạo tài khoản mới"}
            </button>
          </p>
        </div>

      </div>
    </div>
  );
}