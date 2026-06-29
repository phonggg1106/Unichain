import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

export default function SellerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const userDataString = localStorage.getItem("user");
  const currentUser = userDataString ? JSON.parse(userDataString) : null;
  const currentUserId = currentUser ? (currentUser.user_id || currentUser.id) : null;

  useEffect(() => {
    const fetchSellerOrders = async () => {
      if (!currentUserId) return;
      try {
        const res = await axios.get(`http://127.0.0.1:8000/seller-orders/${currentUserId}`);
        setOrders(res.data);
      } catch (error) {
        console.error("Lỗi lấy đơn bán:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSellerOrders();
  }, [currentUserId]);

  if (!currentUserId) {
    return (
      <div className="flex flex-col items-center justify-center py-32 px-4 text-center">
        <div className="w-16 h-16 mb-4 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Yêu cầu đăng nhập</h2>
        <p className="text-slate-500 font-medium">Vui lòng đăng nhập hệ thống để quản lý đơn bán hàng.</p>
      </div>
    );
  }

  if (loading) return (
    <div className="flex justify-center items-center py-40">
      <div className="w-8 h-8 border-2 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 sm:px-6">
      
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Đơn cần giao</h2>
        <p className="text-slate-500 font-medium text-sm">Quản lý và theo dõi các đơn hàng khách đã thanh toán qua Escrow.</p>
      </div>
      
      {orders.length === 0 ? (
        <div className="text-center py-20 bg-white border border-slate-200 rounded-2xl">
          <p className="text-slate-500 font-medium mb-4">Bạn chưa có đơn hàng nào cần xử lý.</p>
          <button onClick={() => navigate('/shop/post')} className="text-blue-600 font-semibold hover:underline underline-offset-4">
            Đăng bán thêm sản phẩm
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map(order => (
            <div key={order.id} className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-sm transition-shadow">
              
              {/* --- PHẦN TRÊN: THÔNG TIN SẢN PHẨM & TRẠNG THÁI --- */}
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                
                <div className="flex gap-5 items-start">
                  <div className="w-20 h-20 shrink-0 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 flex items-center justify-center">
                    <img src={order.image_url} alt="" className="w-full h-full object-cover" />
                  </div>
                  
                  <div>
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Escrow: #{order.escrow_id}</span>

                    </div>
                    <h3 className="font-bold text-slate-900 text-lg mb-1 leading-snug line-clamp-1">{order.product_name}</h3>
                    <div className="flex items-center gap-4 mt-2">
                      <p className="text-slate-900 font-bold">{order.price_eth} <span className="text-xs text-slate-500 uppercase">ETH</span></p>
                      

                      <Link 
                        to={`/tx/${order.tx_hash}`} 
                        className="text-xs font-semibold text-slate-400 hover:text-blue-600 transition-colors underline underline-offset-4"
                      >
                        Chi tiết Blockchain
                      </Link>

                    </div>
                  </div>
                </div>

<div className="w-full md:w-auto flex flex-col md:items-end gap-3 shrink-0 border-t md:border-t-0 border-slate-100 pt-4 md:pt-0">
          {order.status === 'completed' ? (
            <div className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-emerald-50 text-emerald-700 rounded-xl font-semibold text-sm border border-emerald-100">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path></svg>
              Tiền đã vào ví
            </div>
          ) : order.status === 'refunded' ? (
            <div className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-rose-50 text-rose-700 rounded-xl font-semibold text-sm border border-rose-100">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              Đã hủy đơn
            </div>
          ) : (
            <div className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-amber-50 text-amber-700 rounded-xl font-semibold text-sm border border-amber-100">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              Chờ khách xác nhận
            </div>
          )}
        </div>
              </div>

              {/* --- PHẦN DƯỚI: THÔNG TIN GIAO HANG (Chỉ hiển thị người bán) --- */}
              <div className="mt-6 pt-5 border-t border-slate-100">
                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">Thông tin nhận hàng của khách</h4>
                <div className="bg-slate-50 rounded-xl border border-slate-100 p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500 mb-1">Người nhận</p>
                    <p className="text-sm font-semibold text-slate-900">{order.recipient_name}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 mb-1">Số điện thoại</p>
                    <p className="text-sm font-semibold text-slate-900">{order.phone_number}</p>
                  </div>
                  <div className="sm:col-span-2 md:col-span-2">
                    <p className="text-xs font-medium text-slate-500 mb-1">Địa chỉ chi tiết</p>
                    <p className="text-sm font-semibold text-slate-900 leading-snug">{order.full_address}</p>
                  </div>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}