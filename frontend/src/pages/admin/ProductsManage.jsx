import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function ProductsManage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]); // 🚀 State lưu danh sách danh mục
  const [loading, setLoading] = useState(true);

  // Trạng thái Modal Đánh Giá
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedProductReviews, setSelectedProductReviews] = useState({ avg_rating: 0, total_reviews: 0, reviews: [] });
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [selectedProductName, setSelectedProductName] = useState('');

  // Trạng thái Modal Thêm Danh mục
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryForm, setCategoryForm] = useState({ name: '', slug: '' });
  const [isSubmittingCategory, setIsSubmittingCategory] = useState(false);

  // 🚀 Lấy dữ liệu Sản phẩm & Danh mục khi load trang
  const fetchData = async () => {
    try {
      setLoading(true);
      const [prodRes, catRes] = await Promise.all([
        axios.get('http://127.0.0.1:8000/products'),
        axios.get('http://127.0.0.1:8000/categories') // Lấy danh sách danh mục
      ]);
      setProducts(prodRes.data);
      setCategories(catRes.data);
    } catch (error) {
      console.error("Lỗi lấy dữ liệu:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleBanProduct = (id) => {
    if(window.confirm("Bạn có chắc chắn muốn gỡ sản phẩm này khỏi hệ thống?")) {
      alert("Tính năng gỡ sản phẩm của Admin đang được xây dựng!");
    }
  };

  const handleViewReviews = async (productId, productName) => {
    setSelectedProductName(productName);
    setIsReviewModalOpen(true);
    setLoadingReviews(true);
    
    try {
      const res = await axios.get(`http://127.0.0.1:8000/products/${productId}/reviews`);
      setSelectedProductReviews(res.data);
    } catch (error) {
      console.error("Lỗi lấy đánh giá:", error);
      alert("Không thể tải đánh giá lúc này.");
    } finally {
      setLoadingReviews(false);
    }
  };

  const handleDeleteReview = (reviewId) => {
    if(window.confirm("Bạn có chắc chắn muốn xóa vĩnh viễn đánh giá này?")) {
      alert(`Tính năng xóa đánh giá (ID: ${reviewId}) của Admin đang được xây dựng!`);
    }
  };

  // ==========================================
  // LOGIC XỬ LÝ DANH MỤC (Thêm & Xóa)
  // ==========================================
  
  const generateSlug = (text) => {
    return text.toString().toLowerCase()
      .replace(/á|à|ả|ạ|ã|ă|ắ|ằ|ẳ|ẵ|ặ|â|ấ|ầ|ẩ|ẫ|ậ/gi, 'a')
      .replace(/é|è|ẻ|ẽ|ẹ|ê|ế|ề|ể|ễ|ệ/gi, 'e')
      .replace(/i|í|ì|ỉ|ĩ|ị/gi, 'i')
      .replace(/ó|ò|ỏ|õ|ọ|ô|ố|ồ|ổ|ỗ|ộ|ơ|ớ|ờ|ở|ỡ|ợ/gi, 'o')
      .replace(/ú|ù|ủ|ũ|ụ|ư|ứ|ừ|ử|ữ|ự/gi, 'u')
      .replace(/ý|ỳ|ỷ|ỹ|ỵ/gi, 'y')
      .replace(/đ/gi, 'd')
      .replace(/\s+/g, '-')           
      .replace(/[^\w\-]+/g, '')       
      .replace(/\-\-+/g, '-')         
      .replace(/^-+/, '')             
      .replace(/-+$/, '');            
  };

  const handleCategoryNameChange = (e) => {
    const newName = e.target.value;
    setCategoryForm({
      name: newName,
      slug: generateSlug(newName) 
    });
  };

  const handleSubmitCategory = async (e) => {
    e.preventDefault();
    if (!categoryForm.name || !categoryForm.slug) return alert("Vui lòng điền đủ thông tin!");

    setIsSubmittingCategory(true);
    try {
      await axios.post('http://127.0.0.1:8000/categories', categoryForm);
      alert("Thêm danh mục thành công!");
      setIsCategoryModalOpen(false);
      setCategoryForm({ name: '', slug: '' }); // Xóa trắng form
      
      // 🚀 Cập nhật lại danh sách danh mục
      const catRes = await axios.get('http://127.0.0.1:8000/categories');
      setCategories(catRes.data);
    } catch (error) {
      alert(error.response?.data?.detail || "Lỗi: Tên danh mục hoặc Slug đã tồn tại!");
    } finally {
      setIsSubmittingCategory(false);
    }
  };

  // 🚀 Hàm Xóa Danh Mục
  const handleDeleteCategory = async (id, name) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa danh mục "${name}"?`)) return;
    
    try {
      await axios.delete(`http://127.0.0.1:8000/categories/${id}`);
      alert("Xóa danh mục thành công!");
      // Cập nhật lại danh sách
      setCategories(categories.filter(cat => cat.id !== id));
    } catch (error) {
      // Backend sẽ trả về lỗi 400 nếu danh mục đang chứa sản phẩm
      alert(error.response?.data?.detail || "Lỗi khi xóa danh mục.");
    }
  };

  const renderStars = (rating) => (
    <div className="flex gap-1">
      {[...Array(5)].map((_, i) => (
        <svg key={i} className={`w-3 h-3 ${i < rating ? 'text-amber-500' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Quản lý Sản phẩm & Đánh giá</h2>
        <button 
          onClick={() => setIsCategoryModalOpen(true)}
          className="bg-slate-900 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-sm hover:bg-slate-800 transition-colors"
        >
          + Thêm danh mục
        </button>
      </div>

      {/* 🚀 KHU VỰC HIỂN THỊ DANH MỤC */}
      <div className="mb-6 bg-white p-5 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">
          Danh mục hiện có ({categories.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {categories.length > 0 ? (
            categories.map(cat => (
              <div key={cat.id} className="group flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg text-sm font-semibold border border-slate-200 transition-colors">
                <span>{cat.name}</span>
                {/* Nút Xóa danh mục */}
                <button 
                  onClick={() => handleDeleteCategory(cat.id, cat.name)}
                  className="text-slate-400 hover:text-rose-500 bg-white hover:bg-rose-50 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-all ml-1"
                  title="Xóa danh mục"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
              </div>
            ))
          ) : (
            <span className="text-slate-400 text-sm font-medium">Chưa có danh mục nào trên hệ thống.</span>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500 flex justify-center items-center gap-3">
             <div className="w-5 h-5 border-2 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
             Đang tải dữ liệu...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-sm uppercase tracking-wider">
                  <th className="p-4 font-semibold border-b">ID</th>
                  <th className="p-4 font-semibold border-b">Sản phẩm</th>
                  <th className="p-4 font-semibold border-b">Giá (ETH)</th>
                  <th className="p-4 font-semibold border-b">Tồn kho</th>
                  <th className="p-4 font-semibold border-b">Trạng thái</th>
                  <th className="p-4 font-semibold border-b text-center">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.length > 0 ? (
                  products.map(product => (
                    <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 text-slate-500 font-mono text-sm">#{product.id}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={product.image_url} alt="" className="w-10 h-10 rounded-lg object-cover border border-slate-200 bg-white" />
                          <span className="font-semibold text-slate-800 line-clamp-1">{product.name}</span>
                        </div>
                      </td>
                      <td className="p-4 font-bold text-slate-900">{product.price_eth}</td>
                      <td className="p-4 text-sm font-medium text-slate-600">{product.quantity}</td>
                      <td className="p-4">
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                          {product.status}
                        </span>
                      </td>
                      <td className="p-4 text-center space-x-2">
                        <button 
                          onClick={() => handleViewReviews(product.id, product.name)}
                          className="text-blue-600 hover:bg-blue-50 border border-transparent hover:border-blue-100 px-3 py-1.5 rounded-lg font-semibold text-xs transition-colors"
                        >
                          Xem Đánh giá
                        </button>
                        
                        <button 
                          onClick={() => handleBanProduct(product.id)}
                          className="text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 px-3 py-1.5 rounded-lg font-semibold text-xs transition-colors"
                        >
                          Khóa SP
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-500 font-medium">Chưa có sản phẩm nào trên hệ thống.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL THÊM DANH MỤC */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-fade-in border border-slate-100">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-900">Thêm danh mục mới</h3>
              <button 
                onClick={() => setIsCategoryModalOpen(false)} 
                className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <form onSubmit={handleSubmitCategory} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Tên danh mục</label>
                <input 
                  type="text" required
                  value={categoryForm.name}
                  onChange={handleCategoryNameChange}
                  className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 font-medium text-slate-900 transition-all placeholder:text-slate-400" 
                  placeholder="Ví dụ: Laptop Gaming" 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Đường dẫn (Slug)</label>
                <input 
                  type="text" required
                  value={categoryForm.slug}
                  onChange={(e) => setCategoryForm({...categoryForm, slug: e.target.value})}
                  className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 font-mono text-sm text-slate-600 transition-all placeholder:text-slate-400" 
                  placeholder="vi-du-laptop-gaming" 
                />
                <p className="text-xs font-medium text-slate-400 mt-2">Đường dẫn tự động tạo, có thể sửa thủ công.</p>
              </div>

              <div className="pt-2 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="flex-1 px-4 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 transition-colors"
                >
                  Hủy bỏ
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmittingCategory}
                  className="flex-1 px-4 py-3 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 disabled:opacity-50 transition-colors flex justify-center items-center gap-2"
                >
                  {isSubmittingCategory ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : "Lưu danh mục"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL XEM ĐÁNH GIÁ */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden animate-fade-in">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Quản lý Đánh giá</h3>
                <p className="text-sm font-medium text-slate-500 line-clamp-1">{selectedProductName}</p>
              </div>
              <button 
                onClick={() => setIsReviewModalOpen(false)} 
                className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-grow bg-white">
              {loadingReviews ? (
                <div className="flex justify-center items-center py-10">
                  <div className="w-6 h-6 border-2 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
                </div>
              ) : (
                <>
                  <div className="flex gap-4 mb-6 pb-6 border-b border-slate-100">
                     <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex-1 text-center">
                        <span className="block text-3xl font-black text-slate-900 mb-1">{selectedProductReviews.avg_rating}</span>
                        <span className="text-xs font-bold text-slate-400 uppercase">Sao trung bình</span>
                     </div>
                     <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex-1 text-center">
                        <span className="block text-3xl font-black text-slate-900 mb-1">{selectedProductReviews.total_reviews}</span>
                        <span className="text-xs font-bold text-slate-400 uppercase">Lượt đánh giá</span>
                     </div>
                  </div>

                  {selectedProductReviews.reviews.length > 0 ? (
                    <div className="space-y-4">
                      {selectedProductReviews.reviews.map(review => (
                        <div key={review.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row gap-4 justify-between items-start group">
                          <div>
                            <div className="flex items-center gap-2 mb-1.5">
                              <span className="font-bold text-slate-800 text-sm">{review.reviewer}</span>
                              <span className="text-[11px] font-medium text-slate-400">• {new Date(review.created_at).toLocaleDateString('vi-VN')}</span>
                            </div>
                            <div className="mb-2">{renderStars(review.rating)}</div>
                            <p className="text-sm font-medium text-slate-600">"{review.comment}"</p>
                          </div>
                          <button 
                            onClick={() => handleDeleteReview(review.id)}
                            className="shrink-0 text-xs font-bold text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                          >
                            Xóa vi phạm
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10">
                      <p className="text-slate-500 font-medium">Sản phẩm này chưa có đánh giá nào.</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}