import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function RemoveProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  // Lay thong tin user hien tai de kiem tra quyen
  const userDataString = localStorage.getItem("user");
  const currentUser = userDataString ? JSON.parse(userDataString) : null;
  const currentUserId = currentUser ? (currentUser.user_id || currentUser.id) : null;

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(`http://127.0.0.1:8000/products/${id}`);
        setProduct(response.data);
      } catch (error) {
        console.error("Loi lay san pham:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleConfirmRemove = async () => {
    try {
      await axios.put(`http://127.0.0.1:8000/products/${id}/remove?user_id=${currentUserId}`);
      alert("Go san pham thanh cong!");
      navigate('/shop/products'); 
    } catch (error) {
      console.error("Loi khi go:", error);
      alert("Co loi xay ra hoac ban khong phai chu san pham nay!");
    }
  };

  if (loading) return <div className="text-center py-20 font-bold">Dang tai du lieu...</div>;
  if (!product) return <div className="text-center py-20">Khong tim thay san pham!</div>;
  

  if (product.seller_id !== currentUserId) {
    return (
      <div className="max-w-2xl mx-auto py-20 text-center">
        <h2 className="text-2xl font-bold text-red-600 mb-4">Cảnh báo vi phạm!</h2>
        <p>Ban khong co quyen go san pham cua nguoi khac.</p>
        <button onClick={() => navigate(-1)} className="mt-4 bg-gray-600 text-white px-6 py-2 rounded">Quay lai</button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-12 px-4 text-center">
      <div className="bg-white p-8 rounded-xl shadow-md border border-red-100">
        <h2 className="text-3xl font-bold text-red-600 mb-6">Xác nhận gỡ sản phẩm</h2>
        <p className="text-gray-600 mb-6 text-lg">
          Ban co chac chan muon go san pham <strong>"{product.name}"</strong> khoi cua hang khong? 
          Hanh dong nay se an san pham, khach hang se khong the mua duoc nua.
        </p>

        <img 
          src={product.image_url} 
          alt={product.name} 
          className="w-48 h-48 object-cover mx-auto rounded-lg mb-8 shadow"
        />

        <div className="flex justify-center gap-4">
          <button 
            onClick={() => navigate(-1)} 
            className="bg-gray-200 text-gray-800 px-8 py-3 rounded-lg font-bold hover:bg-gray-300 transition"
          >
            Hủy, quay lại
          </button>
          <button 
            onClick={handleConfirmRemove} 
            className="bg-red-500 text-white px-8 py-3 rounded-lg font-bold hover:bg-red-600 transition"
          >
            Xác nhận Gỡ
          </button>
        </div>
      </div>
    </div>
  );
}