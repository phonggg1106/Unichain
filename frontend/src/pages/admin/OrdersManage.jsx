import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function OrdersManage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/admin/transactions');
      setOrders(res.data);
    } catch (error) {
      console.error("Lỗi lấy danh sách giao dịch:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Hàm xử lý duyệt hoàn tiền của Admin
  const handleApproveRefund = async (escrowId) => {
    if (!window.confirm("Phê duyệt yêu cầu hoàn tiền cho đơn hàng này?")) return;
    try {
      await axios.post('http://127.0.0.1:8000/admin/approve-refund', { escrow_id: escrowId });
      alert("Đã phê duyệt hoàn tiền!");
      fetchOrders(); // Load lại bảng
    } catch (error) {
      alert("Lỗi khi duyệt hoàn tiền");
    }
  };

  // Hàm từ chối hoàn tiền
  const handleRejectRefund = async (escrowId) => {
    if (!window.confirm("Từ chối yêu cầu hoàn tiền và đưa đơn về trạng thái Funded?")) return;
    try {
      // Gọi API đổi status về 'funded'
      await axios.post('http://127.0.0.1:8000/admin/reject-refund', { escrow_id: escrowId });
      alert("Đã từ chối hoàn tiền!");
      fetchOrders();
    } catch (error) {
      alert("Lỗi khi từ chối hoàn tiền");
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Quản lý Giao dịch Escrow</h2>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Đang tải dữ liệu...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider">
                  <th className="p-4 border-b">Mã Escrow</th>
                  <th className="p-4 border-b">Sản phẩm</th>
                  <th className="p-4 border-b">Trạng thái</th>
                  <th className="p-4 border-b text-center">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="p-4 font-bold">#{order.escrow_id}</td>
                    <td className="p-4">{order.product_name}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        order.status === 'completed' ? 'bg-green-100 text-green-700' : 
                        order.status === 'pending_refund' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      {order.status === 'pending_refund' ? (
                        <div className="flex gap-2 justify-center">
                          <button onClick={() => handleApproveRefund(order.escrow_id)} className="bg-emerald-600 text-white px-3 py-1 rounded text-xs hover:bg-emerald-700">Duyệt</button>
                          <button onClick={() => handleRejectRefund(order.escrow_id)} className="bg-rose-600 text-white px-3 py-1 rounded text-xs hover:bg-rose-700">Từ chối</button>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-xs italic">Không có hành động</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}