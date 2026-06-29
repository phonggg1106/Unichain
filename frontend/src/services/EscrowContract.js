import Web3Service from "./web3Service";
// Import file JSON bạn vừa copy sang
import EscrowMarketABI from "../contracts/EscrowMarket.json";

const CONTRACT_ADDRESS = "0x72ed69321b49eDCa8043a63eAfD4Fe89cB20701d"; 

export const getEscrowContract = () => {
  const web3 = Web3Service.getInstance().getWeb3();
  const contract = new web3.eth.Contract(EscrowMarketABI.abi, CONTRACT_ADDRESS);
  return contract;
};