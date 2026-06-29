import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../features/account/accountSlice.js';
import Web3Service from '../services/Web3Service.js';

export default function ConnectWalletButton() {
  const dispatch = useDispatch();
  const { address } = useSelector((state) => state.account);
  
  // State luu tru thong tin user hien tai
  const [currentUser, setCurrentUser] = useState(null);

  // 1. Lay thong tin user tu localStorage khi component vua render & IN CONSOLE
  useEffect(() => {
    const userDataString = localStorage.getItem("user");
    if (userDataString) {
      const user = JSON.parse(userDataString);
      setCurrentUser(user);
      
      // ==========================================
      // IN RA CONSOLE MỖI KHI VÀO TRANG
      // ==========================================
      console.log("=== THÔNG TIN TÀI KHOẢN ===");
      console.log("Tên đăng nhập:", user.username);
      console.log("Địa chỉ ví (Database):", user.wallet_address ? user.wallet_address : "Chưa liên kết ví nào");
      console.log("===========================");
    }
  }, []);

  // 2. Kiem tra va tu dong ket noi (Chi ket noi khi vi MetaMask KHOP voi vi trong Database)
  useEffect(() => {
    const checkConnection = async () => {
      if (!currentUser || !currentUser.wallet_address) return; 

      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' });
          
          if (accounts.length > 0) {
            const walletAddress = accounts[0];
            
            if (walletAddress.toLowerCase() === currentUser.wallet_address.toLowerCase()) {
              const web3 = Web3Service.getInstance().getWeb3();
              const balanceWei = await web3.eth.getBalance(walletAddress);
              
              dispatch(
                login({
                  address: walletAddress,
                  balance: web3.utils.fromWei(balanceWei, "ether"),
                  status: true,
                })
              );
            }
          }
        } catch (error) {
          console.error("Loi khi tu dong kiem tra vi:", error);
        }
      }
    };

    checkConnection();
  }, [dispatch, currentUser]);

  // 3. Ham xu ly khi nguoi dung chu dong bam "Ket noi vi"
  const handleConnectMetaMask = async () => {
    if (!currentUser) {
      alert("Bạn phải đăng nhập trước khi liên kết ví!");
      return;
    }

    if (window.ethereum) {
      try {
        // 1. ÉP METAMASK MỞ BẢNG CHỌN TÀI KHOẢN MỚI
        await window.ethereum.request({
          method: 'wallet_requestPermissions',
          params: [{ eth_accounts: {} }]
        });

        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        const walletAddress = accounts[0];
        
        // 3. GỌI API ĐỂ LƯU VÀO DATABASE
        const response = await axios.post('http://127.0.0.1:8000/users/update-wallet', {
          user_id: currentUser.user_id || currentUser.id,
          wallet_address: walletAddress
        });

        // 4. CẬP NHẬT GIAO DIỆN NẾU THÀNH CÔNG
        const updatedUser = { ...currentUser, wallet_address: walletAddress };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setCurrentUser(updatedUser);
        alert("Liên kết ví thành công!");
        window.location.reload(); 

      } catch (error) {
        // Nếu người dùng bấm "Hủy" trong MetaMask
        if (error.code === 4001) {
          console.log("Người dùng đã hủy yêu cầu kết nối ví.");
          return;
        }

        // Bắt lỗi từ Backend trả về (Ví trùng)
        if (error.response && error.response.data && error.response.data.detail) {
          alert("Lỗi: " + error.response.data.detail);
        } else {
          alert("Không thể kết nối ví. Vui lòng thử lại.");
        }
        console.error("Lỗi chi tiết:", error);
      }
    } else {
      alert("Vui lòng cài đặt MetaMask!");
    }
  };

  if (currentUser && currentUser.wallet_address) {
    return (
      <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg font-bold inline-block border border-green-300 shadow-sm">
        {currentUser.wallet_address.substring(0, 4)}...{currentUser.wallet_address.slice(-2)}
      </div>
    );
  }

  return (
    <button onClick={handleConnectMetaMask} className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-bold shadow-md transition-all">
      🦊 Kết nối ví
    </button>
  );
}