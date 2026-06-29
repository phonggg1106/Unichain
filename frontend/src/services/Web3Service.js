import Web3 from "web3";

class Web3Service {
  constructor() {
    if (window.ethereum) {
      this.web3 = new Web3(window.ethereum);
      console.log("🔥 TÌNH TRẠNG WEB3: Đang dùng MetaMask!", this.web3.currentProvider);
    } else {
      console.warn("Chưa cài đặt MetaMask! Web3 sẽ không hoạt động chuẩn.");
      const provider = new Web3.providers.HttpProvider("http://127.0.0.1:7545");
      this.web3 = new Web3(provider);
    }
  }

  static getInstance() {
    if (!Web3Service.instance) {
      Web3Service.instance = new Web3Service();
    }
    return Web3Service.instance;
  }

  getWeb3() {
    return this.web3;
  }
}

export default Web3Service;