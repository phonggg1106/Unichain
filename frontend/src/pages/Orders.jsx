import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { getEscrowContract } from '../services/EscrowContract.js';
import { useNavigate, Link } from 'react-router-dom';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { address } = useSelector((state) => state.account);
  const navigate = useNavigate();

  // Trạng thái Modal đánh giá
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedTxId, setSelectedTxId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const userDataString = localStorage.getItem("user");
  const currentUser = userDataString ? JSON.parse(userDataString) : null;
  const currentUserId = currentUser ? (currentUser.user_id || currentUser.id) : null;

  const fetchOrders = async () => {
    if (!currentUserId) return;
    try {
      const res = await axios.get(`http://127.0.0.1:8000/orders/${currentUserId}`);
      setOrders(res.data);
    } catch (error) {
      console.error("Lỗi lấy đơn hàng:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [currentUserId]);

  // 1. Xác nhận nhận hàng (Hoàn tất giao dịch)
  const handleConfirmReceipt = async (tx) => {
    if (!window.confirm("Bạn xác nhận đã nhận hàng?")) return;
    if (!address) return alert("Vui lòng kết nối MetaMask.");

    try {
      setLoading(true);
      const contract = getEscrowContract();
      await contract.methods.confirmDelivery(tx.escrow_id).send({ from: address });
      await axios.post('http://127.0.0.1:8000/transactions/complete', { escrow_id: tx.escrow_id });
      alert("Xác nhận thành công!");
      fetchOrders();
    } catch (error) {
      alert("Lỗi xác nhận.");
    } finally {
      setLoading(false);
    }
  };

  // 2. Gửi yêu cầu hoàn tiền cho Admin
  const handleRequestRefund = async (tx) => {
    if (!window.confirm("Gửi yêu cầu hoàn tiền cho Admin?")) return;

    try {
      setLoading(true);
      await axios.post('http://127.0.0.1:8000/transactions/request-refund', { escrow_id: tx.escrow_id });
      alert("Đã gửi yêu cầu. Vui lòng chờ Admin duyệt!");
      fetchOrders();
    } catch (error) {
      alert("Lỗi gửi yêu cầu.");
    } finally {
      setLoading(false);
    }
  };

  // 3. Rút tiền về ví (Chỉ gọi khi Admin đã duyệt)
  const handleRefund = async (tx) => {
    if (!window.confirm("Bạn muốn nhận lại tiền từ Smart Contract?")) return;
    if (!address) return alert("Vui lòng kết nối MetaMask.");

    try {
      setLoading(true);
      const contract = getEscrowContract();
      await contract.methods.refundToBuyer(tx.escrow_id).send({ from: address });
      await axios.post('http://127.0.0.1:8000/transactions/refund', { escrow_id: tx.escrow_id });
      alert("Hoàn tiền thành công!");
      fetchOrders();
    } catch (error) {
      alert("Lỗi hoàn tiền.");
    } finally {
      setLoading(false);
    }
  };

  const openReviewModal = (txId) => {
    setSelectedTxId(txId);
    setIsReviewModalOpen(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://127.0.0.1:8000/reviews', {
        transaction_id: selectedTxId,
        reviewer_id: parseInt(currentUserId),
        rating: rating,
        comment: comment
      });
      alert("Đánh giá thành công!");
      setIsReviewModalOpen(false);
      fetchOrders();
    } catch (error) {
      alert("Lỗi gửi đánh giá.");
    }
  };

  if (!currentUserId) return <div className="py-32 text-center">Vui lòng đăng nhập.</div>;
  if (loading) return <div className="py-40 text-center">Đang tải...</div>;

  return (
    <div className="max-w-5xl mx-auto py-12 px-4">
      <h2 className="text-3xl font-bold mb-8">Đơn mua của bạn</h2>
      
      {orders.length === 0 ? <p>Bạn chưa có đơn mua nào.</p> : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white border p-6 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex gap-5 items-center">
                <img src={order.image_url} className="w-16 h-16 rounded-lg object-cover border border-slate-100" />
                <div>
                  <h3 className="font-bold text-slate-900 mb-1">{order.product_name}</h3>
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-sm font-medium text-slate-600">
                      Escrow: <span className="font-bold text-slate-800">#{order.escrow_id}</span> - <span className="font-bold text-slate-900">{order.price_eth} ETH</span>
                    </p>
                    {/* THÊM LINK CHI TIẾT BLOCKCHAIN TẠI ĐÂY */}
                    <Link 
                      to={`/tx/${order.tx_hash}`} 
                      className="text-xs font-semibold text-slate-400 hover:text-blue-600 transition-colors underline underline-offset-4"
                    >
                      Chi tiết Blockchain
                    </Link>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                {order.status === 'funded' ? (
                  <>
                    <button onClick={() => handleConfirmReceipt(order)} className="bg-black text-white px-4 py-2 rounded-lg text-sm">Đã nhận hàng</button>
                    <button onClick={() => handleRequestRefund(order)} className="bg-rose-50 text-rose-600 px-4 py-2 rounded-lg text-sm">Gửi yêu cầu hoàn tiền</button>
                  </>
                ) : order.status === 'pending_refund' ? (
                  <span className="text-amber-600 font-bold text-sm italic">Đang chờ Admin duyệt hoàn tiền...</span>
                ) : order.status === 'refund_approved' ? (
                  <button onClick={() => handleRefund(order)} className="bg-rose-600 text-white px-4 py-2 rounded-lg text-sm font-bold animate-pulse">
                    Bấm để nhận lại tiền
                  </button>
                ) : order.status === 'completed' ? (
                  !order.is_reviewed ? <button onClick={() => openReviewModal(order.id)} className="border px-4 py-2 rounded-lg text-sm">Đánh giá</button> 
                  : <span className="text-emerald-600 font-bold text-sm">Đã đánh giá</span>
                ) : order.status === 'refunded' ? (
                  <span className="text-rose-600 font-bold text-sm">Đã hoàn tiền</span>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Đánh giá giữ nguyên */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleSubmitReview} className="bg-white p-6 rounded-2xl w-full max-w-sm">
            <h3 className="font-bold mb-4">Đánh giá sản phẩm</h3>
            <select value={rating} onChange={(e) => setRating(e.target.value)} className="w-full p-2 border mb-4">
              {[5,4,3,2,1].map(r => <option value={r} key={r}>{r} Sao</option>)}
            </select>
            <textarea className="w-full border p-2 mb-4" placeholder="Nhận xét..." onChange={(e) => setComment(e.target.value)}></textarea>
            <div className="flex gap-2">
              <button type="button" onClick={() => setIsReviewModalOpen(false)} className="flex-1 border p-2 rounded">Hủy</button>
              <button type="submit" className="flex-1 bg-black text-white p-2 rounded">Gửi</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}