require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.19",
  networks: {
    ganache: {
      url: "http://127.0.0.1:7545",
      accounts: ["0xdbb6d564ddcc15e6892bd511482b99a585c4ed2517b9d66e31e1f04966e6cb48"]
    }
  }
};