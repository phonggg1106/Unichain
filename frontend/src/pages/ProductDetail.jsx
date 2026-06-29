import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux'; 
import { getEscrowContract } from "../services/EscrowContract.js";
import Web3Service from "../services/web3Service.js";
import axios from 'axios'; 

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [product, setProduct] = useState(null); 
  
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showCheckout, setShowCheckout] = useState(false); 
  const [isAddingNew, setIsAddingNew] = useState(false); 
  
  const [reviewsInfo, setReviewsInfo] = useState({ avg_rating: 0, total_reviews: 0, reviews: [] });
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newAddr, setNewAddr] = useState('');

  const { address } = useSelector((state) => state.account);
  const userDataString = localStorage.getItem("user");
  const currentUser = userDataString ? JSON.parse(userDataString) : null;
  const currentUserId = currentUser ? (currentUser.user_id || currentUser.id) : null;
  const isOwner = product && currentUserId === product.seller_id;

  const fetchData = async () => {
    try {
      const res = await axios.get(`http://127.0.0.1:8000/products/${id}`);
      setProduct(res.data);
      
      const reviewRes = await axios.get(`http://127.0.0.1:8000/products/${id}/reviews`);
      setReviewsInfo(reviewRes.data);
      
      if (currentUserId) {
        const addrRes = await axios.get(`http://127.0.0.1:8000/addresses/${currentUserId}`);
        setAddresses(addrRes.data);
        if (addrRes.data.length > 0) setSelectedAddressId(addrRes.data[0].id);
      }
    } catch (error) {
      console.error("Lỗi load data:", error);
    }
  };

  useEffect(() => { fetchData(); }, [id, currentUserId]);

  const handleAddNewAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://127.0.0.1:8000/addresses', {
        user_id: parseInt(currentUserId),
        recipient_name: newName,
        phone_number: newPhone,
        full_address: newAddr,
        is_default: false
      });
      alert("Đã thêm địa chỉ giao hàng.");
      setIsAddingNew(false);
      fetchData(); 
      setSelectedAddressId(res.data.address_id); 
    } catch (error) {
      alert("Lỗi khi lưu địa chỉ.");
    }
  };

  const handleFinalPurchase = async () => {
    if (!address) return alert("Vui lòng kết nối ví MetaMask.");
    if (!selectedAddressId) return alert("Vui lòng chọn địa chỉ giao hàng.");

    if (currentUser && currentUser.wallet_address) {
      if (address.toLowerCase() !== currentUser.wallet_address.toLowerCase()) {
        return alert(`Sai ví. Vui lòng chuyển sang ví đã liên kết: ${currentUser.wallet_address}`);
      }
    }

    try {
      setLoading(true);
      const web3 = Web3Service.getInstance().getWeb3();
      const contract = getEscrowContract();
      const amountInWei = web3.utils.toWei(product.price_eth.toString(), "ether");
      const transactionId = Math.floor(Math.random() * 1000000); 

      // Gọi lệnh này chắc chắn sẽ mở MetaMask yêu cầu ký giao dịch chuyển tiền
      const tx = await contract.methods.deposit(transactionId, parseInt(id), product.seller_wallet)
        .send({ from: address, value: amountInWei, gas: 3000000 });

      await axios.post('http://127.0.0.1:8000/transactions', {
        escrow_id: transactionId,
        product_id: parseInt(id),
        buyer_id: parseInt(currentUserId),      
        buyer_wallet: address,        
        seller_id: parseInt(product.seller_id), 
        address_id: parseInt(selectedAddressId),
        tx_hash: tx.transactionHash,
        status: 'funded' 
      });

      alert("Giao dịch Escrow thành công.");
      navigate('/shop/orders');
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.detail || "Giao dịch thất bại.");
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating) => (
    <div className="flex gap-1">
      {[...Array(5)].map((_, i) => (
        <svg key={i} className={`w-4 h-4 ${i < rating ? 'text-slate-800' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );

  if (!product) return (
    <div className="flex justify-center items-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 sm:px-6">
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* CỘT TRÁI: Hình ảnh, Mô tả, Đánh giá */}
        <div className="lg:col-span-2 space-y-10">
          <div className="rounded-2xl overflow-hidden bg-slate-50 border border-slate-200 flex items-center justify-center p-8 sm:p-12">
            <img 
              src={product.image_url} 
              className="w-auto h-auto max-w-full max-h-[400px] object-contain drop-shadow-sm rounded-lg" 
              alt={product.name} 
            />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-4">{product.name}</h1>
            <div className="flex items-center gap-4 mb-6">
              {reviewsInfo.avg_rating > 0 ? renderStars(Math.round(reviewsInfo.avg_rating)) : <span className="text-sm text-slate-400 font-medium">Chưa có đánh giá</span>}
              <span className="text-sm font-medium text-slate-500">{reviewsInfo.total_reviews} đánh giá</span>
            </div>
            
            <h3 className="text-lg font-semibold text-slate-900 mb-3">Thông tin chi tiết</h3>
            <p className="text-slate-600 leading-relaxed font-medium whitespace-pre-line bg-slate-50 p-6 rounded-2xl border border-slate-100">
              {product.description}
            </p>
          </div>

          <div className="pt-8 border-t border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900 mb-6">Đánh giá từ người mua</h3>
            {reviewsInfo.reviews.length > 0 ? (
              <div className="space-y-6">
                {reviewsInfo.reviews.map(review => (
                  <div key={review.id} className="pb-6 border-b border-slate-100 last:border-0">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center text-sm">
                        {review.reviewer.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 block text-sm">{review.reviewer}</span>
                        <span className="text-xs text-slate-400 font-medium">{new Date(review.created_at).toLocaleDateString('vi-VN')}</span>
                      </div>
                    </div>
                    <div className="mb-2">{renderStars(review.rating)}</div>
                    <p className="text-slate-600 font-medium text-sm">"{review.comment}"</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 font-medium text-sm">Sản phẩm này chưa có đánh giá.</p>
            )}
          </div>
        </div>
        
        {/* CỘT PHẢI: Panel Thanh toán cố định (Sticky) */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="mb-6 pb-6 border-b border-slate-100">
              <span className="block text-sm font-semibold text-slate-500 mb-1">Giá bán</span>
              <div className="text-3xl font-bold text-slate-900 flex items-baseline gap-2">
                {product.price_eth} <span className="text-base text-slate-500 font-medium uppercase">ETH</span>
              </div>
            </div>

            <div className="flex items-center justify-between mb-8">
              <span className="text-sm font-semibold text-slate-600">Trạng thái kho</span>
              <span className={`text-sm font-bold ${product.quantity > 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                {product.quantity > 0 ? `Còn ${product.quantity} sản phẩm` : "Hết hàng"}
              </span>
            </div>

            {isOwner ? (
              <button onClick={() => navigate(`/shop/product/${product.id}/remove`)} className="w-full bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 py-3.5 rounded-xl font-bold transition-colors">
                Xóa sản phẩm
              </button>
            ) : (
              <>
                {/* HỆ THỐNG KIỂM TRA METAMASK MỚI TRƯỚC KHI HIỆN BẢNG CHỌN ĐỊA CHỈ */}
                {!showCheckout ? (
                  <button 
                    onClick={async () => {
                      if (!currentUserId) return alert("Vui lòng đăng nhập để tiếp tục.");
                      
                      if (!window.ethereum) return alert("Vui lòng cài đặt MetaMask!");
                      
                      try {
                        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
                        const currentWallet = accounts[0];

                        if (currentUser && currentUser.wallet_address) {
                          if (currentWallet.toLowerCase() !== currentUser.wallet_address.toLowerCase()) {
                            return alert(`Sai ví MetaMask! Vui lòng chuyển sang ví đã liên kết với tài khoản này: ${currentUser.wallet_address}`);
                          }
                        } else {
                           return alert("Bạn chưa liên kết ví với tài khoản này. Vui lòng vào trang cá nhân để liên kết.");
                        }

                        setShowCheckout(true);
                      } catch (error) {
                        console.error("Lỗi kết nối ví:", error);
                        alert("Bạn đã hủy yêu cầu kết nối ví hoặc có lỗi xảy ra.");
                      }
                    }} 
                    disabled={product.quantity <= 0}
                    className="w-full bg-slate-900 text-white py-4 rounded-xl font-semibold hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 transition-all"
                  >
                    Mua hàng an toàn
                  </button>
                ) : (
                  <div className="animate-fade-in space-y-4">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-semibold text-slate-800 text-sm">Thông tin nhận hàng</h3>
                      <button onClick={() => setShowCheckout(false)} className="text-slate-400 hover:text-slate-600 text-xs font-medium">Hủy</button>
                    </div>

                    {!isAddingNew ? (
                      <div>
                        {addresses.length > 0 ? (
                          <>
                            <select 
                              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl mb-3 text-sm font-medium text-slate-700 outline-none focus:border-slate-400 transition-colors"
                              value={selectedAddressId}
                              onChange={(e) => setSelectedAddressId(e.target.value)}
                            >
                              {addresses.map(addr => (
                                <option key={addr.id} value={addr.id}>{addr.recipient_name} - {addr.full_address}</option>
                              ))}
                            </select>
                            <button onClick={() => setIsAddingNew(true)} className="text-slate-600 hover:text-slate-900 text-xs font-semibold underline underline-offset-4">
                              Thêm địa chỉ mới
                            </button>
                          </>
                        ) : (
                          <div className="text-center py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 mb-3">
                            <p className="text-slate-500 mb-2 font-medium text-xs">Chưa có thông tin nhận hàng</p>
                            <button onClick={() => setIsAddingNew(true)} className="text-slate-900 font-semibold text-xs underline underline-offset-4">Thêm ngay</button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <form onSubmit={handleAddNewAddress} className="space-y-3">
                        <input type="text" placeholder="Tên người nhận" className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:border-slate-400" required onChange={e => setNewName(e.target.value)} />
                        <input type="text" placeholder="Số điện thoại" className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:border-slate-400" required onChange={e => setNewPhone(e.target.value)} />
                        <textarea placeholder="Địa chỉ chi tiết" className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:border-slate-400 h-20 resize-none" required onChange={e => setNewAddr(e.target.value)} />
                        <div className="flex gap-2">
                          <button type="submit" className="flex-1 bg-slate-900 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-800">Lưu</button>
                          <button type="button" onClick={() => setIsAddingNew(false)} className="px-4 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50">Hủy</button>
                        </div>
                      </form>
                    )}

                    {/* NÚT THỰC THI GIAO DỊCH */}
                    <button 
                      onClick={handleFinalPurchase}
                      disabled={loading || !selectedAddressId || isAddingNew}
                      className="w-full mt-4 bg-blue-600 text-white py-4 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex justify-center items-center gap-2"
                    >
                      {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : "Xác nhận & Thanh toán"}
                    </button>
                  </div>
                )}
              </>
            )}
            
            <div className="mt-6 pt-6 border-t border-slate-100 flex items-start gap-3">
              <svg className="w-5 h-5 text-emerald-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                Tiền của bạn được giữ an toàn trong Smart Contract và chỉ chuyển cho người bán khi bạn xác nhận đã nhận hàng.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}