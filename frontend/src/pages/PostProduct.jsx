import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function PostProduct() {
  const navigate = useNavigate();
  
  const [name, setName] = useState('');
  const [priceEth, setPriceEth] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [categoryId, setCategoryId] = useState(''); // Mặc định rỗng, sẽ set khi load xong API
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const [previewUrl, setPreviewUrl] = useState(null);
  
  // 🚀 STATE LƯU DANH SÁCH DANH MỤC
  const [categories, setCategories] = useState([]);

  const userDataString = localStorage.getItem("user");
  const currentUser = userDataString ? JSON.parse(userDataString) : null;
  const currentUserId = currentUser ? (currentUser.user_id || currentUser.id) : null;

  // 🚀 FETCH DANH MỤC KHI COMPONENT RENDER
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:8000/categories');
        setCategories(res.data);
        // Tự động chọn danh mục đầu tiên nếu có data
        if (res.data.length > 0) {
          setCategoryId(res.data[0].id);
        }
      } catch (error) {
        console.error("Lỗi tải danh mục:", error);
      }
    };
    fetchCategories();
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    
    if (selectedFile) {
      setPreviewUrl(URL.createObjectURL(selectedFile));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentUserId) {
      alert("Bạn cần đăng nhập để đăng sản phẩm!");
      return;
    }

    if (!file) {
      alert("Vui lòng chọn ảnh sản phẩm từ máy tính!");
      return;
    }

    if (!categoryId) {
      alert("Vui lòng chọn danh mục sản phẩm!");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('name', name);
      formData.append('price_eth', priceEth);
      formData.append('quantity', quantity); 
      formData.append('category_id', categoryId);
      formData.append('description', description);
      formData.append('seller_id', currentUserId);
      formData.append('file', file);

      await axios.post('http://127.0.0.1:8000/upload-product', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      alert("Đăng sản phẩm thành công!");
      navigate('/shop/products'); 
    } catch (error) {
      console.error("Lỗi khi đăng sản phẩm:", error);
      alert("Có lỗi xảy ra khi đăng sản phẩm.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 sm:px-6">
      
      <div className="mb-10">
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">Đăng bán sản phẩm</h2>
        <p className="text-slate-500 font-medium">Nhập thông tin chi tiết và tải lên hình ảnh sản phẩm của bạn.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-8 md:p-10 border border-slate-200 shadow-sm">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          
          {/* CỘT 1: Thông tin cơ bản */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Tên sản phẩm</label>
              <input 
                type="text" 
                required 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 outline-none focus:border-slate-400 focus:bg-white transition-colors" 
                placeholder="Nhập tên sản phẩm..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Giá bán (ETH)</label>
                <div className="relative">
                  <input 
                    type="number" 
                    step="0.0001" 
                    required 
                    value={priceEth} 
                    onChange={(e) => setPriceEth(e.target.value)}
                    className="w-full p-3.5 pl-4 pr-14 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 outline-none focus:border-slate-400 focus:bg-white transition-colors" 
                    placeholder="0.00"
                  />
                  <span className="absolute right-4 top-3.5 font-bold text-slate-400">ETH</span>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Số lượng kho</label>
                <input 
                  type="number" 
                  min="1" 
                  required 
                  value={quantity} 
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 outline-none focus:border-slate-400 focus:bg-white transition-colors" 
                />
              </div>
            </div>

            {/* 🚀 RENDER DANH MỤC ĐỘNG */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Danh mục</label>
              <select 
                value={categoryId} 
                onChange={(e) => setCategoryId(e.target.value)}
                required
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 outline-none focus:border-slate-400 focus:bg-white transition-colors cursor-pointer"
              >
                {categories.length > 0 ? (
                  categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))
                ) : (
                  <option value="" disabled>Đang tải danh mục...</option>
                )}
              </select>
            </div>
          </div>

          {/* CỘT 2: Upload Ảnh & Preview */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Ảnh sản phẩm</label>
              <input 
                type="file" 
                accept="image/*" 
                required 
                onChange={handleFileChange}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-slate-200 file:text-slate-700 hover:file:bg-slate-300 transition-all cursor-pointer outline-none focus:border-slate-400 focus:bg-white" 
              />
            </div>

            <div>
              <span className="block text-sm font-semibold text-slate-700 mb-2">Xem trước ảnh</span>
              <div className="w-full aspect-[4/3] rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden p-4">
                {previewUrl ? (
                  <img 
                    src={previewUrl} 
                    alt="Preview" 
                    className="w-full h-full object-contain drop-shadow-sm rounded-lg"
                  />
                ) : (
                  <div className="text-center">
                    <svg className="mx-auto h-12 w-12 text-slate-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-slate-400 text-sm font-medium">Chưa có hình ảnh</span>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>

        {/* HÀNG DƯỚI: Mô tả chi tiết & Nút Submit */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <div className="mb-8">
            <label className="block text-sm font-semibold text-slate-700 mb-2">Mô tả chi tiết</label>
            <textarea 
              rows="5" 
              required 
              value={description} 
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 outline-none focus:border-slate-400 focus:bg-white transition-colors resize-none leading-relaxed" 
              placeholder="Nhập thông tin chi tiết, tình trạng sản phẩm..."
            ></textarea>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-500 font-medium">
              Thông tin sản phẩm sẽ được lưu trữ và quản lý công khai.
            </p>
            <button 
              type="submit" 
              disabled={loading}
              className="w-full sm:w-auto min-w-[200px] bg-blue-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-blue-700 disabled:bg-slate-300 disabled:text-slate-500 transition-all shadow-sm flex items-center justify-center gap-2"
            >
              {loading ? (
                <><div className="w-5 h-5 border-2 border-slate-400 border-t-white rounded-full animate-spin"></div> Đang xử lý...</>
              ) : (
                "Xác nhận đăng bán"
              )}
            </button>
          </div>
        </div>

      </form>
    </div>
  );
}