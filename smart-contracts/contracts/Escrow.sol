// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title EscrowMarket
 * @dev Hợp đồng thông minh giữ tiền giao dịch cho đến khi người mua xác nhận nhận hàng.
 */
contract EscrowMarket {
    
    // Các trạng thái của một giao dịch
    enum Status { OPEN, FUNDED, COMPLETED, CANCELLED }

    struct Transaction {
        uint productId;      // ID sản phẩm từ Database của bạn
        address buyer;       // Địa chỉ ví người mua
        address payable seller; // Địa chỉ ví người bán (có thể nhận tiền)
        uint amount;         // Số tiền (Wei)
        Status status;       // Trạng thái hiện tại
    }

    // Lưu trữ danh sách giao dịch dựa trên ID từ Database
    mapping(uint => Transaction) public transactions;

    // Sự kiện để Frontend lắng nghe
    event Deposited(uint indexed transactionId, address indexed buyer, uint amount);
    event Delivered(uint indexed transactionId, address indexed seller, uint amount);

    /**
     * @dev Bước 1: Người mua đặt cọc tiền vào Smart Contract.
     * @param _transactionId ID của đơn hàng từ Database.
     * @param _productId ID của sản phẩm.
     * @param _seller Địa chỉ ví người bán.
     */
    function deposit(uint _transactionId, uint _productId, address payable _seller) public payable {
        require(msg.value > 0, "So tien gui phai lon hon 0");
        require(transactions[_transactionId].status == Status.OPEN, "Giao dich nay da ton tai");

        transactions[_transactionId] = Transaction({
            productId: _productId,
            buyer: msg.sender,
            seller: _seller,
            amount: msg.value,
            status: Status.FUNDED
        });

        emit Deposited(_transactionId, msg.sender, msg.value);
    }

    /**
     * @dev Bước 2: Người mua xác nhận đã nhận hàng. Tiền được giải ngân cho người bán.
     * @param _transactionId ID của đơn hàng.
     */
    function confirmDelivery(uint _transactionId) public {
        Transaction storage txn = transactions[_transactionId];
        
        require(txn.status == Status.FUNDED, "Giao dich chua duoc thanh toan");
        require(msg.sender == txn.buyer, "Chi co nguoi mua moi co quyen xac nhan");

        txn.status = Status.COMPLETED;
        
        // Chuyển tiền từ Smart Contract cho người bán
        uint amountToTransfer = txn.amount;
        (bool success, ) = txn.seller.call{value: amountToTransfer}("");
        require(success, "Giao dich chuyen tien cho nguoi ban that bai");

        emit Delivered(_transactionId, txn.seller, amountToTransfer);
    }
    function refundToBuyer(uint _transactionId) public {
        Transaction storage txn = transactions[_transactionId];
        
        require(txn.status == Status.FUNDED, "Giao dich khong o trang thai co the hoan tien");
        require(msg.sender == txn.buyer, "Chi nguoi mua moi co quyen yeu cau hoan tien");

        // Chuyển lại tiền từ Smart Contract cho người mua
        uint amountToRefund = txn.amount;
        txn.status = Status.CANCELLED; // Đổi trạng thái sang CANCELLED
        
        (bool success, ) = txn.buyer.call{value: amountToRefund}("");
        require(success, "Giao dich hoan tien that bai");
    }
    
    // Hàm kiểm tra số dư hiện tại của hợp đồng (dùng để debug)
    function getContractBalance() public view returns (uint) {
        return address(this).balance;
    }
}