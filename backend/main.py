from fastapi import FastAPI, UploadFile, File, Depends, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from passlib.context import CryptContext
from pydantic import BaseModel
import requests
from fastapi.middleware.cors import CORSMiddleware
import models
from database import SessionLocal, engine
from sqlalchemy import func
from datetime import datetime, date, timedelta

# Khoi tao bang trong database (chi tao bang moi, khong update cot cu)
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

PINATA_API_KEY = "32b245c35346cbb992b1"
PINATA_SECRET_API_KEY = "985f95d2bc8d17ca1259f30d39fdb0e448b1d74f5f0dbe722eb619f6902e6523"

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ==========================================
# 1. CAC PYDANTIC MODEL
# ==========================================
class UserAuth(BaseModel):
    username: str
    password: str
    email: str = None

class WalletUpdate(BaseModel):
    user_id: int
    wallet_address: str

class AddressCreate(BaseModel):
    user_id: int
    recipient_name: str
    phone_number: str
    full_address: str
    is_default: bool = False

class TransactionCreate(BaseModel):
    escrow_id: int
    product_id: int
    buyer_id: int
    buyer_wallet: str  
    seller_id: int
    address_id: int    
    tx_hash: str
    status: str

class ReviewCreate(BaseModel):
    transaction_id: int
    reviewer_id: int
    rating: int
    comment: str

class CategoryCreate(BaseModel):
    name: str
    slug: str

# ==========================================
# 2. API AUTH & USERS
# ==========================================
@app.post("/register")
async def register(user: UserAuth, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.username == user.username).first():
        raise HTTPException(status_code=400, detail="Ten dang nhap da ton tai")
    
    hashed_password = pwd_context.hash(user.password)
    new_user = models.User(username=user.username, email=user.email, password_hash=hashed_password)
    db.add(new_user)
    db.commit()
    return {"message": "Dang ky thanh cong!"}

@app.post("/login")
async def login(user: UserAuth, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if not db_user or not pwd_context.verify(user.password, db_user.password_hash):
        raise HTTPException(status_code=400, detail="Sai thong tin dang nhap")
    
    return {
        "message": "Thanh cong", 
        "user_id": db_user.id, 
        "username": db_user.username,
        "wallet_address": db_user.wallet_address 
    }

@app.post("/users/update-wallet")
async def update_wallet(data: WalletUpdate, db: Session = Depends(get_db)):
    # 1. Kiểm tra xem ví này đã thuộc về user nào khác chưa
    existing_wallet_user = db.query(models.User).filter(models.User.wallet_address == data.wallet_address).first()
    
    # Nếu ví đã tồn tại và không phải của chính user này => Báo lỗi
    if existing_wallet_user and existing_wallet_user.id != data.user_id:
        raise HTTPException(
            status_code=400, 
            detail="Ví này đã được liên kết với một tài khoản khác!"
        )
    
    # 2. Tìm user hiện tại
    user = db.query(models.User).filter(models.User.id == data.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Khong tim thay nguoi dung")
    
    # 3. Cập nhật ví
    user.wallet_address = data.wallet_address
    db.commit()
    return {"message": "Lien ket vi thanh cong", "wallet_address": user.wallet_address}

# ==========================================
# 3. API ADDRESSES
# ==========================================
@app.post("/addresses")
async def add_address(data: AddressCreate, db: Session = Depends(get_db)):
    if data.is_default:
        db.query(models.Address).filter(models.Address.user_id == data.user_id).update({"is_default": False})
    
    new_address = models.Address(
        user_id=data.user_id,
        recipient_name=data.recipient_name,
        phone_number=data.phone_number,
        full_address=data.full_address,
        is_default=data.is_default
    )
    db.add(new_address)
    db.commit()
    return {"message": "Da luu dia chi", "address_id": new_address.id}

@app.get("/addresses/{user_id}")
async def get_user_addresses(user_id: int, db: Session = Depends(get_db)):
    addresses = db.query(models.Address).filter(models.Address.user_id == user_id).all()
    return addresses

@app.delete("/addresses/{address_id}")
async def delete_address(address_id: int, user_id: int, db: Session = Depends(get_db)):
    addr = db.query(models.Address).filter(models.Address.id == address_id, models.Address.user_id == user_id).first()
    if not addr:
        raise HTTPException(status_code=404, detail="Khong tim thay dia chi")
    db.delete(addr)
    db.commit()
    return {"message": "Da xoa dia chi"}

# ==========================================
# 4. API PRODUCTS
# ==========================================
@app.post("/upload-product")
async def upload_product(
    name: str = Form(...),
    price_eth: float = Form(...),
    quantity: int = Form(1),
    category_id: int = Form(1),
    description: str = Form(...),
    seller_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    try:
        file_content = await file.read()
        pinata_url = "https://api.pinata.cloud/pinning/pinFileToIPFS"
        headers = {"pinata_api_key": PINATA_API_KEY, "pinata_secret_api_key": PINATA_SECRET_API_KEY}
        files = {"file": (file.filename, file_content, file.content_type)}
        
        print(f"--> Dang day anh {file.filename} len Pinata IPFS...")
        res = requests.post(pinata_url, files=files, headers=headers)
        
        if res.status_code != 200:
            print("❌ LOI TU PINATA:", res.text)
            raise HTTPException(status_code=500, detail="Loi tai anh len IPFS")
            
        image_url = f"https://gateway.pinata.cloud/ipfs/{res.json()['IpfsHash']}"
        
        new_product = models.Product(
            name=name, price_eth=price_eth, quantity=quantity, category_id=category_id, 
            description=description, seller_id=seller_id, image_url=image_url, status='available'
        )
        db.add(new_product)
        db.commit()
        db.refresh(new_product)
        
        return {"message": "Dang san pham thanh cong!", "product_id": new_product.id, "image_url": image_url}

    except Exception as e:
        db.rollback() 
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/products")
async def get_all_products(db: Session = Depends(get_db)):
    return db.query(models.Product).filter(models.Product.status == "available").all()

@app.get("/products/{product_id}")
async def get_product_detail(product_id: int, db: Session = Depends(get_db)):
    result = db.query(models.Product, models.User.wallet_address).\
        join(models.User, models.Product.seller_id == models.User.id).\
        filter(models.Product.id == product_id).first()
        
    if not result:
        raise HTTPException(status_code=404, detail="Khong tim thay san pham")
        
    product, seller_wallet = result
    return {
        "id": product.id,
        "name": product.name,
        "description": product.description,
        "price_eth": product.price_eth,
        "quantity": product.quantity,
        "image_url": product.image_url,
        "seller_id": product.seller_id,
        "seller_wallet": seller_wallet 
    }

@app.put("/products/{product_id}/remove")
async def remove_product(product_id: int, user_id: int, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Khong tim thay san pham")
    if product.seller_id != user_id:
        raise HTTPException(status_code=403, detail="Khong co quyen go")
        
    product.status = 'unavailable'
    db.commit()
    return {"message": "Go san pham thanh cong"}

# ==========================================
# 5. API TRANSACTIONS & ORDERS
# ==========================================
@app.post("/transactions")
async def create_transaction(tx_data: TransactionCreate, db: Session = Depends(get_db)):
    buyer = db.query(models.User).filter(models.User.id == tx_data.buyer_id).first()
    if not buyer:
        raise HTTPException(status_code=404, detail="Khong tim thay tai khoan nguoi mua")
    
    if buyer.wallet_address and buyer.wallet_address.lower() != tx_data.buyer_wallet.lower():
        raise HTTPException(status_code=400, detail="Vi thanh toan khong khop voi vi he thong!")

    try:
        new_tx = models.Transaction(
            escrow_id=tx_data.escrow_id,
            product_id=tx_data.product_id,
            buyer_id=tx_data.buyer_id,    
            seller_id=tx_data.seller_id,
            address_id=tx_data.address_id, 
            tx_hash=tx_data.tx_hash,
            escrow_status=tx_data.status
        )
        db.add(new_tx)
        
        product = db.query(models.Product).filter(models.Product.id == tx_data.product_id).first()
        if product and product.quantity > 0:
            product.quantity -= 1
            if product.quantity == 0:
                product.status = 'unavailable'
                
        db.commit()
        db.refresh(new_tx)
        
        return {"message": "Luu giao dich thanh cong", "transaction_id": new_tx.id}
        
    except Exception as e:
        db.rollback()
        print("❌ CRASH DATABASE GIAO DICH:", str(e))
        raise HTTPException(status_code=500, detail=f"Loi Database: {str(e)}")

@app.post("/transactions/complete")
async def complete_transaction(data: dict, db: Session = Depends(get_db)):
    tx = db.query(models.Transaction).filter(models.Transaction.escrow_id == data['escrow_id']).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Khong tim thay")
    
    tx.escrow_status = "completed"
    db.commit()
    return {"message": "Hoan thanh"}

@app.get("/orders/{buyer_id}")
async def get_user_orders(buyer_id: int, db: Session = Depends(get_db)):
    orders = db.query(models.Transaction, models.Product).\
        join(models.Product, models.Transaction.product_id == models.Product.id).\
        filter(models.Transaction.buyer_id == buyer_id).all()
    
    result = []
    for tx, prod in orders:
        # Kiem tra xem giao dich nay da co ai danh gia chua
        is_reviewed = db.query(models.Review).filter(models.Review.transaction_id == tx.id).first() is not None
        
        result.append({
            "id": tx.id,
            "escrow_id": tx.escrow_id,
            "product_name": prod.name,
            "image_url": prod.image_url,
            "price_eth": prod.price_eth,
            "tx_hash": tx.tx_hash,
            "status": tx.escrow_status,
            "is_reviewed": is_reviewed  # Truyen bien nay len cho React
        })
    return result

@app.get("/seller-orders/{seller_id}")
async def get_seller_orders(seller_id: int, db: Session = Depends(get_db)):
    orders = db.query(models.Transaction, models.Product, models.Address).\
        join(models.Product, models.Transaction.product_id == models.Product.id).\
        join(models.Address, models.Transaction.address_id == models.Address.id).\
        filter(models.Transaction.seller_id == seller_id).all()
    
    result = []
    for tx, prod, addr in orders:
        result.append({
            "id": tx.id,
            "escrow_id": tx.escrow_id,
            "product_name": prod.name,
            "image_url": prod.image_url,
            "price_eth": prod.price_eth,
            "status": tx.escrow_status,
            "tx_hash": tx.tx_hash,
            "recipient_name": addr.recipient_name,
            "phone_number": addr.phone_number,
            "full_address": addr.full_address
        })
    return result

# ==========================================
# 6. API REVIEWS
# ==========================================
@app.get("/products/{product_id}/reviews")
async def get_product_reviews(product_id: int, db: Session = Depends(get_db)):
    reviews_data = db.query(models.Review, models.User.username).\
        join(models.Transaction, models.Review.transaction_id == models.Transaction.id).\
        join(models.User, models.Review.reviewer_id == models.User.id).\
        filter(models.Transaction.product_id == product_id).all()
    
    result = []
    total_rating = 0
    
    for review, username in reviews_data:
        total_rating += review.rating
        result.append({
            "id": review.id,
            "reviewer": username,
            "rating": review.rating,
            "comment": review.comment,
            "created_at": review.created_at
        })
        
    avg_rating = round(total_rating / len(result), 1) if result else 0
        
    return {
        "avg_rating": avg_rating,
        "total_reviews": len(result),
        "reviews": result
    }

@app.post("/reviews")
async def create_review(data: ReviewCreate, db: Session = Depends(get_db)):
    tx = db.query(models.Transaction).filter(models.Transaction.id == data.transaction_id).first()
    if not tx or tx.escrow_status != 'completed':
        raise HTTPException(status_code=400, detail="Chỉ được đánh giá khi đơn hàng đã hoàn tất")
        
    new_review = models.Review(
        transaction_id=data.transaction_id,
        reviewer_id=data.reviewer_id,
        rating=data.rating,
        comment=data.comment
    )
    db.add(new_review)
    db.commit()
    return {"message": "Cảm ơn bạn đã đánh giá!"}


@app.post("/admin-login")
async def admin_login(user: UserAuth, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if not db_user or not pwd_context.verify(user.password, db_user.password_hash):
        raise HTTPException(status_code=400, detail="Sai thông tin đăng nhập")
    
    # CHỐT CHẶN BẢO MẬT: Kiểm tra cột role
    if db_user.role != 'admin':
        raise HTTPException(status_code=403, detail="Tài khoản không có quyền quản trị viên!")
    
    return {
        "message": "Đăng nhập Admin thành công", 
        "user_id": db_user.id, 
        "username": db_user.username,
        "role": db_user.role
    }
@app.get("/admin/users")
async def admin_get_all_users(db: Session = Depends(get_db)):
    users = db.query(models.User).all()
    result = []
    for u in users:
        result.append({
            "id": u.id,
            "username": u.username,
            "email": u.email,
            "role": u.role,
            "wallet_address": u.wallet_address,
            "created_at": u.created_at
        })
    return result

@app.get("/admin/transactions")
async def admin_get_all_transactions(db: Session = Depends(get_db)):
    txs = db.query(models.Transaction, models.Product.name).\
        join(models.Product, models.Transaction.product_id == models.Product.id).all()
    
    result = []
    for tx, product_name in txs:
        result.append({
            "id": tx.id,
            "escrow_id": tx.escrow_id,
            "product_name": product_name,
            "buyer_id": tx.buyer_id,
            "seller_id": tx.seller_id,
            "tx_hash": tx.tx_hash,
            "status": tx.escrow_status,
            "created_at": tx.created_at
        })
    return result


@app.get("/admin/revenue/daily")
def get_daily_revenue(db: Session = Depends(get_db)):
    today = datetime.now()
    daily_dict = {}
    for i in range(29, -1, -1):
        d = today - timedelta(days=i)
        daily_dict[d.strftime("%d/%m")] = 0.0
    thirty_days_ago = today - timedelta(days=30)
    
    results = db.query(
        func.date(models.Transaction.created_at).label('tx_date'),
        func.sum(models.Product.price_eth).label('total_eth')
    ).join(
        models.Product, models.Transaction.product_id == models.Product.id
    ).filter(
        models.Transaction.escrow_status == 'completed',
        models.Transaction.created_at >= thirty_days_ago
    ).group_by(
        func.date(models.Transaction.created_at)
    ).all()

    for r in results:
        if r.tx_date:
            date_obj = r.tx_date if isinstance(r.tx_date, date) else datetime.strptime(str(r.tx_date), "%Y-%m-%d").date()
            date_str = date_obj.strftime("%d/%m")
            if date_str in daily_dict: 
                daily_dict[date_str] += float(r.total_eth or 0)
                

    formatted_data = [{"name": k, "eth": round(v, 4)} for k, v in daily_dict.items()]
    return formatted_data



@app.get("/admin/revenue/monthly")
def get_monthly_revenue(db: Session = Depends(get_db)):
    monthly_dict = {f"Tháng {i}": 0.0 for i in range(1, 13)}
    current_year = datetime.now().year

    results = db.query(
        func.date_format(models.Transaction.created_at, '%Y-%m').label('tx_month'),
        func.sum(models.Product.price_eth).label('total_eth')
    ).join(
        models.Product, models.Transaction.product_id == models.Product.id
    ).filter(
        models.Transaction.escrow_status == 'completed'
    ).group_by(
        func.date_format(models.Transaction.created_at, '%Y-%m')
    ).all()

    for r in results:
        if r.tx_month:
            year_str, month_str = r.tx_month.split('-')
            if int(year_str) == current_year:
                month_key = f"Tháng {int(month_str)}"
                if month_key in monthly_dict:
                    monthly_dict[month_key] += float(r.total_eth or 0)

    formatted_data = [{"name": k, "eth": round(v, 4)} for k, v in monthly_dict.items()]
    return formatted_data


# ==========================================
# API QUẢN LÝ DANH MỤC (CATEGORIES)
# ==========================================

# 1. Lấy danh sách danh mục
@app.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    return db.query(models.Category).all()

# 2. Thêm danh mục mới
@app.post("/categories")
def create_category(category: CategoryCreate, db: Session = Depends(get_db)):
    # Kiểm tra xem Tên hoặc Slug đã tồn tại chưa
    existing = db.query(models.Category).filter(
        (models.Category.name == category.name) | (models.Category.slug == category.slug)
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Tên danh mục hoặc Đường dẫn (Slug) đã tồn tại!")
        
    new_category = models.Category(name=category.name, slug=category.slug)
    db.add(new_category)
    db.commit()
    db.refresh(new_category)
    return new_category

# 3. Xóa danh mục
@app.delete("/categories/{id}")
def delete_category(id: int, db: Session = Depends(get_db)):
    category = db.query(models.Category).filter(models.Category.id == id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Không tìm thấy danh mục!")
        
    products_using = db.query(models.Product).filter(models.Product.category_id == id).first()
    if products_using:
        raise HTTPException(status_code=400, detail="Không thể xóa! Đang có sản phẩm thuộc danh mục này.")
        
    db.delete(category)
    db.commit()
    return {"message": "Xóa danh mục thành công"}

@app.post("/transactions/refund")
def refund_transaction(data: dict, db: Session = Depends(get_db)):
    tx = db.query(models.Transaction).filter(models.Transaction.escrow_id == data['escrow_id']).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Khong tim thay giao dich")
    
    tx.escrow_status = "refunded"
    
    product = db.query(models.Product).filter(models.Product.id == tx.product_id).first()
    if product:
        product.quantity += 1
        product.status = 'available'
        
    db.commit()
    return {"message": "Da hoan tien thanh cong"}
    
# API 1: Người dùng gửi yêu cầu hoàn tiền (Status: pending_refund)
@app.post("/transactions/request-refund")
async def request_refund(data: dict, db: Session = Depends(get_db)):
    tx = db.query(models.Transaction).filter(models.Transaction.escrow_id == data['escrow_id']).first()
    if not tx: raise HTTPException(status_code=404, detail="Khong tim thay")
    
    tx.escrow_status = "pending_refund" # Trạng thái chờ Admin
    db.commit()
    return {"message": "Đã gửi yêu cầu cho Admin"}


@app.post("/admin/approve-refund")
async def approve_refund(data: dict, db: Session = Depends(get_db)):
    tx = db.query(models.Transaction).filter(models.Transaction.escrow_id == data['escrow_id']).first()
    if not tx: raise HTTPException(status_code=404, detail="Khong tim thay")
    
    tx.escrow_status = "refund_approved"
    db.commit()
    return {"message": "Admin đã duyệt, người dùng có thể rút tiền"}

@app.post("/admin/reject-refund")
async def reject_refund(data: dict, db: Session = Depends(get_db)):
    tx = db.query(models.Transaction).filter(models.Transaction.escrow_id == data['escrow_id']).first()
    if tx:
        tx.escrow_status = "funded"
        db.commit()
    return {"message": "Đã từ chối hoàn tiền"}