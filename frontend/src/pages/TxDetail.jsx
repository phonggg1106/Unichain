import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Web3Service from '../services/web3Service.js';

export default function TxDetail() {
  const { hash } = useParams();
  const navigate = useNavigate();
  const [txData, setTxData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTx = async () => {
      try {
        const web3 = Web3Service.getInstance().getWeb3();
        const data = await web3.eth.getTransaction(hash);
        setTxData(data);
      } catch (error) {
        console.error("Lỗi khi truy xuất dữ liệu Blockchain:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTx();
  }, [hash]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        <span className="ml-3 font-bold text-gray-500">Đang lục tìm trên Blockchain...</span>
      </div>
    );
  }

  if (!txData) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500 font-bold text-xl mb-4">❌ Không tìm thấy giao dịch này trên Local Node!</p>
        <button onClick={() => navigate(-1)} className="text-blue-600 hover:underline">Quay lại</button>
      </div>
    );
  }

  // Khởi tạo web3 để dùng tool quy đổi tiền tệ
  const web3 = Web3Service.getInstance().getWeb3();
  const ethValue = web3.utils.fromWei(txData.value, 'ether');

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      {/* Nút quay lại & Tiêu đề */}
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate(-1)}
          className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-bold transition-all text-sm"
        >
          ← Quay lại
        </button>
        <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
          🔍 Chi tiết giao dịch (Local)
        </h2>
      </div>

      {/* Thẻ (Card) hiển thị thông tin */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        
        {/* Header của thẻ */}
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <span className="font-bold text-gray-600">Trạng thái:</span>
          <span className="bg-green-100 text-green-700 px-4 py-1 rounded-full text-sm font-bold flex items-center gap-1">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            Thành công (Đã ghi vào Block)
          </span>
        </div>

        {/* Danh sách dữ liệu */}
        <div className="p-6 flex flex-col gap-6">
          
          {/* Mã Hash */}
          <div className="flex flex-col md:flex-row gap-2 md:gap-8 border-b border-gray-50 pb-4">
            <span className="w-48 font-bold text-gray-500 shrink-0">Mã TxHash:</span>
            <span className="font-mono text-gray-800 break-all">{txData.hash}</span>
          </div>

          {/* Block Number */}
          <div className="flex flex-col md:flex-row gap-2 md:gap-8 border-b border-gray-50 pb-4">
            <span className="w-48 font-bold text-gray-500 shrink-0">Block Number:</span>
            <span className="font-bold text-blue-600">#{txData.blockNumber}</span>
          </div>

          {/* Ví gửi */}
          <div className="flex flex-col md:flex-row gap-2 md:gap-8 border-b border-gray-50 pb-4">
            <span className="w-48 font-bold text-gray-500 shrink-0">Ví gửi (Khách hàng):</span>
            <span className="font-mono text-gray-800">{txData.from}</span>
          </div>

          {/* Ví nhận */}
          <div className="flex flex-col md:flex-row gap-2 md:gap-8 border-b border-gray-50 pb-4">
            <span className="w-48 font-bold text-gray-500 shrink-0">Ví nhận (Smart Contract):</span>
            <span className="font-mono text-gray-800">{txData.to}</span>
          </div>

          {/* Giá trị giao dịch */}
          <div className="flex flex-col md:flex-row gap-2 md:gap-8 border-b border-gray-50 pb-4 items-center">
            <span className="w-48 font-bold text-gray-500 shrink-0">Giá trị (Value):</span>
            <span className="bg-blue-50 text-blue-700 font-bold px-4 py-2 rounded-lg border border-blue-100 flex items-center gap-2">
              <span className="text-xl">{ethValue}</span> ETH
            </span>
          </div>

          
        </div>
      </div>
    </div>
  );
}