import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Products() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get('http://127.0.0.1:8000/products');
        setProducts(response.data);
      } catch (error) {
        console.error("Loi khi lay san pham tu backend:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filtered = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
      <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
        <div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 tracking-tight mb-2">Sản phẩm</h2>
          <p className="text-slate-500 font-medium">Danh sách các mặt hàng đang được giao dịch.</p>
        </div>
        
        <div className="relative w-full md:w-72 group">
          <input 
            type="text" 
            placeholder="Tìm kiếm sản phẩm..." 
            className="w-full pl-4 pr-10 py-3 bg-white/60 backdrop-blur-sm border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-slate-700 placeholder-slate-400 shadow-sm"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <svg className="absolute right-4 top-3.5 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
        </div>
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center py-32">
          <div className="w-8 h-8 border-2 border-slate-300 border-t-blue-600 rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {filtered.length > 0 ? (
            filtered.map(p => (
              <div 
                key={p.id} 
                onClick={() => navigate(`/shop/product/${p.id}`)} 
                className="group cursor-pointer flex flex-col h-full bg-white p-4 rounded-3xl border border-slate-100 hover:shadow-xl hover:border-slate-200 transition-all duration-300 shadow-sm"
              >
                {/* 🚀 ỐP TRỊNH CHO PHẦN HÌNH ẢNH Ở ĐÂY */}
                <div className="w-full aspect-square mb-5 rounded-2xl overflow-hidden bg-slate-50 flex items-center justify-center p-4 ring-1 ring-black/5 group-hover:scale-[1.02] transition-transform duration-500">
                  <img 
                    src={p.image_url || "https://via.placeholder.com/400x400?text=No+Image"} 
                    alt={p.name} 
                    // Tinh chỉnh cốt lõi: contain để ảnh không bị cắt, max-full để ảnh không tràn khung
                    className="max-w-full max-h-full object-contain drop-shadow-sm" 
                  />
                </div>
                
                <div className="flex flex-col flex-grow px-1">
                  <h3 className="font-semibold text-slate-800 line-clamp-2 leading-snug mb-3 text-sm group-hover:text-blue-600 transition-colors min-h-[40px]">{p.name}</h3>
                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                    <p className="text-slate-900 font-bold text-lg">{p.price_eth} <span className="text-sm text-slate-500 font-medium uppercase">ETH</span></p>
                    <svg className="w-5 h-5 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-20 text-center bg-white border border-slate-100 rounded-3xl shadow-sm">
              <div className="w-16 h-16 mb-4 rounded-full bg-slate-100 flex items-center justify-center text-slate-300 ring-1 ring-slate-200">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path></svg>
              </div>
              <p className="text-slate-500 font-semibold">Hiện không tìm thấy sản phẩm phù hợp.</p>
              <p className="text-slate-400 text-sm mt-1">Vui lòng thử từ khóa khác hoặc xóa bộ lọc.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}