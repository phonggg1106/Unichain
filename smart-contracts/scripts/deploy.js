const hre = require("hardhat");

async function main() {
  console.log("⏳ Đang biên dịch và đưa hợp đồng EscrowMarket lên Ganache...");

  // Bắt đầu deploy hợp đồng
  const EscrowMarket = await hre.ethers.deployContract("EscrowMarket");
  
  // Chờ cho quá trình đưa lên Blockchain hoàn tất
  await EscrowMarket.waitForDeployment();

  console.log(`🚀 THÀNH CÔNG! Hợp đồng đã nằm trên Blockchain.`);
  console.log(`🎯 Địa chỉ hợp đồng: ${EscrowMarket.target}`);
}

// Gọi hàm main để chạy
main().catch((error) => {
  console.error("Lỗi khi deploy:", error);
  process.exitCode = 1;
});