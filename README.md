
## 📝 Quy Trình Thiết Lập Hệ Thống Từ Con Số 0 (Fresh Deployment)

### 1. Cấu Hình Cơ Sở Dữ Liệu (Database Initialization)
Hệ thống sử dụng SQLAlchemy để tự động khởi tạo bảng. Khi triển khai trên máy mới hoặc database rỗng, hãy làm theo các bước sau:

**Bước 1.1: Tạo Schema rỗng**
Mở trình quản trị cơ sở dữ liệu (MySQL Workbench, DBeaver) và tạo một schema rỗng. Đảm bảo cấu hình chuỗi kết nối trong `database.py` trỏ đúng vào schema này.

**Bước 1.2: Khởi chạy Backend để tự động tạo bảng**
Mở terminal tại thư mục `backend` và chạy lệnh Uvicorn. SQLAlchemy sẽ đọc file `models.py` và tự động tạo toàn bộ cấu trúc bảng (users, products, categories, addresses, transactions, reviews).
```bash
cd backend
uvicorn main:app --reload
```

**Bước 1.3: Khởi tạo dữ liệu nền bắt buộc (Mandatory Seed Data)**
⚠️ **LƯU Ý:** Bắt buộc phải chèn dữ liệu danh mục hệ thống trước khi hệ thống vận hành để tránh lỗi khóa ngoại (Foreign Key) khi đăng tải sản phẩm.
Thực thi câu lệnh SQL sau vào database:
```sql
INSERT INTO categories (id, name, slug) VALUES 
(1, 'Điện tử & Công nghệ', 'dien-tu-cong-nghe'),
(2, 'Thời trang & Phụ kiện', 'thoi-trang-phu-kien'),
(3, 'Sách & Thiết bị học tập', 'sach-thiet-bi-hoc-tap'),
(4, 'Đồ gia dụng & Đời sống', 'do-gia-dung-doi-song')
ON DUPLICATE KEY UPDATE name=VALUES(name), slug=VALUES(slug);
```

---
### 2. Đồng Bộ Hóa Mạng Lưới Ganache & Smart Contract
Khi khởi tạo một Workspace/Project mới trên mạng lưới Ganache, hệ thống tài khoản cũ sẽ mất, do đó bạn cần cấp lại tài khoản trả phí Gas trước khi deploy.

**2.1. Cập nhật tài khoản chịu phí Gas (Deployer Account):**
- Mở Ganache, bấm vào biểu tượng "Chìa khóa" ở tài khoản đầu tiên để copy **Private Key**.
- Mở thư mục chứa Smart Contract (ví dụ: `smart_contracts`), tìm file cấu hình `hardhat.config.js` (hoặc `.env`).
- Dán Private Key vừa copy vào mảng `accounts` của mạng lưới `localhost` để Hardhat dùng tài khoản này trả phí gas khi tạo hợp đồng.
**2.2. Triển khai Smart Contract:**
Mở terminal tại thư mục smart_contracts, biên dịch và đẩy dữ liệu lên mạng lưới nội bộ:
- *Môi trường Hardhat:* `npx hardhat run scripts/deploy.js --network localhost`
**2.3. Cập nhật tham chiếu Frontend:**
Sao chép chuỗi định danh hợp đồng mới (Contract Address) sinh ra từ terminal, dán đè vào biến hằng số `ESCROW_ADDRESS` trong file `frontend\src\services\EscrowContract.js`. 
Sau đó copy toàn bộ file smart-contracts\artifacts\contracts\Escrow.sol\EscrowMarket.json sang thư mục contracts bên frontend


## ⚡ Hướng Dẫn Vận Hành Hệ Thống (Execution Commands)

Để khởi động hệ thống, mở song song 2 cửa sổ dòng lệnh độc lập và thực thi các tập lệnh sau:

### 📡 Khởi Chạy Tầng Dịch Vụ Backend (FastAPI Engine)
```bash
cd backend
uvicorn main:app --reload
```
*Trạm lắng nghe cục bộ (Local Gateway):* `http://127.0.0.1:8000`

### 🖥 Khởi Chạy Phân Hệ Giao Diện Frontend (React App)
```bash
npm run dev
```
*Cổng tương tác cục bộ (Client Interface):* `http://localhost:5173`