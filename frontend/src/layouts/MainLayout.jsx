import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';

// Import component nut ket noi vi
import ConnectWalletButton from '../components/ConnectWalletButton.jsx'; 

export default function MainLayout() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-50 via-slate-50 to-purple-50 text-slate-700 font-sans">
      {/* Nền Mesh Gradient: Trắng pha chút xanh mây trời và tím nhạt đã được đưa vào trong div */}
      
      {/* NAVBAR: Dạng viên thuốc lơ lửng (Floating Glass) */}
      <div className="sticky top-4 z-50 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full transition-all">
        <nav className="bg-white/60 backdrop-blur-xl border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-full px-6 h-16 flex justify-between items-center">
          
          <div className="flex items-center gap-8">
            {/* LOGO: Chữ vừa phải, đổ màu tinh tế */}
            <span 
              className="text-xl font-semibold bg-gradient-to-r from-blue-500 to-indigo-500 bg-clip-text text-transparent cursor-pointer tracking-wide" 
              onClick={() => navigate('/shop')}
            >
              UniChain
            </span>
            
            {/* MENU LINKS: Chữ mỏng vừa, hiệu ứng gạch chân mượt mà khi hover */}
            <div className="hidden md:flex space-x-6">
              <Link to="/shop" className="text-sm font-medium text-slate-500 hover:text-blue-600 transition-colors relative group">
                Trang chủ
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-500 transition-all group-hover:w-full rounded-full"></span>
              </Link>
              <Link to="/shop/products" className="text-sm font-medium text-slate-500 hover:text-blue-600 transition-colors relative group">
                Sản phẩm
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-500 transition-all group-hover:w-full rounded-full"></span>
              </Link>
              <Link to="/shop/post" className="text-sm font-medium text-slate-500 hover:text-blue-600 transition-colors relative group">
                Đăng bán
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-500 transition-all group-hover:w-full rounded-full"></span>
              </Link>
              <Link to="/shop/orders" className="text-sm font-medium text-slate-500 hover:text-blue-600 transition-colors relative group">
                Đơn hàng
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-500 transition-all group-hover:w-full rounded-full"></span>
              </Link>
              <Link to="/shop/seller/orders" className="text-sm font-medium text-slate-500 hover:text-blue-600 transition-colors relative group">
                Đơn bán
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-500 transition-all group-hover:w-full rounded-full"></span>
              </Link>
            </div>
          </div>
          
          <div className="flex items-center gap-5">
            {/* Component ket noi vi */}
            <div className="hover:opacity-90 transition-opacity">
              <ConnectWalletButton />
            </div>

            {/* NÚT ĐĂNG XUẤT: Nút viền bo tròn nhẹ nhàng */}
            <button 
              onClick={() => navigate('/')} 
              className="text-sm font-medium text-slate-500 hover:text-rose-500 hover:bg-rose-50 px-4 py-2 rounded-full transition-colors border border-transparent hover:border-rose-100"
            >
              Đăng xuất
            </button>
          </div>
        </nav>
      </div>

      {/* MAIN CONTENT: Thêm margin top để bù lại thanh menu lơ lửng */}
      <main className="flex-grow w-full mt-8">
        <Outlet /> 
      </main>

      {/* FOOTER: Mềm mại và đồng điệu với màu nền */}
      <footer className="mt-16 py-10 border-t border-slate-200/50 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-4 flex flex-col items-center justify-center gap-2">
          <p className="text-sm font-medium text-slate-400">© 2026 UniChain Market. </p>
        </div>
      </footer>
      
    </div>
  );
}