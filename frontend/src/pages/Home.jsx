import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center pt-24 pb-32 px-4 text-center">
      


      <h1 className="text-5xl md:text-7xl font-extrabold text-slate-800 mb-6 tracking-tight leading-tight max-w-4xl mx-auto">
        Nền tảng mua bán <br className="hidden md:block" />
        <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Phi tập trung.</span>
      </h1>
      
      <p className="text-slate-500 text-lg md:text-xl mb-12 max-w-2xl mx-auto font-medium leading-relaxed">
        Sử dụng Smart Contract và hệ thống Escrow để đảm bảo minh bạch, bảo vệ an toàn cho cả người mua lẫn người bán.
      </p>
      
      <button 
        onClick={() => navigate('/shop/products')} 
        className="relative group bg-slate-800 text-white px-10 py-4 rounded-full font-semibold text-lg hover:bg-slate-900 transition-all shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_8px_40px_rgb(0,0,0,0.2)] hover:-translate-y-0.5"
      >
        Xem sản phẩm
      </button>

      <div className="mt-24 grid grid-cols-2 md:grid-cols-3 gap-8 md:gap-16 pt-12 border-t border-slate-200/60 max-w-4xl mx-auto text-slate-400">
        <div className="flex flex-col items-center">
          <span className="text-3xl font-bold text-slate-700 mb-1">Escrow</span>
          <span className="text-sm font-medium">Bảo vệ thanh toán</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-3xl font-bold text-slate-700 mb-1">Web3</span>
          <span className="text-sm font-medium">Giao dịch trực tiếp</span>
        </div>
        <div className="flex flex-col items-center col-span-2 md:col-span-1">
          <span className="text-3xl font-bold text-slate-700 mb-1">0%</span>
          <span className="text-sm font-medium">Phí ẩn</span>
        </div>
      </div>
    </div>
  );
}