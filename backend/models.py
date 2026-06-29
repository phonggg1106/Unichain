from sqlalchemy import Column, Integer, String, Float, Text, ForeignKey, DateTime, Boolean
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

# 1. Bảng Người dùng (Users)
class User(Base):
    __tablename__ = 'users'
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    wallet_address = Column(String(42), unique=True, nullable=True)
    role = Column(String(10), default='user')
    rating_score = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)

    # 🌟 Móc nối: 1 User có nhiều địa chỉ và nhiều sản phẩm
    addresses = relationship("Address", back_populates="owner")
    products = relationship("Product", back_populates="seller")

# 2. Bảng Danh mục (Categories)
class Category(Base):
    __tablename__ = 'categories'
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), nullable=False, unique=True)
    slug = Column(String(50), nullable=False, unique=True)

# 3. Bảng Sản phẩm (Products)
class Product(Base):
    __tablename__ = 'products'
    id = Column(Integer, primary_key=True, index=True)
    category_id = Column(Integer, ForeignKey('categories.id'))
    seller_id = Column(Integer, ForeignKey('users.id'))
    name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    price_eth = Column(Float, nullable=False)
    
    # 🌟 Thêm số lượng kho
    quantity = Column(Integer, default=1)
    
    image_url = Column(String(255), nullable=True)
    status = Column(String(20), default="available")
    created_at = Column(DateTime, default=datetime.utcnow)

    seller = relationship("User", back_populates="products")

# 4. Bảng Sổ Địa chỉ (Addresses) - MỚI HOÀN TOÀN
class Address(Base):
    __tablename__ = 'addresses'
    id = Column(Integer, primary_key=True, index=True)
    
    # Khóa ngoại trỏ về User
    user_id = Column(Integer, ForeignKey('users.id'))
    
    recipient_name = Column(String(100), nullable=False) 
    phone_number = Column(String(20), nullable=False)    
    full_address = Column(Text, nullable=False)          
    is_default = Column(Boolean, default=False)          
    created_at = Column(DateTime, default=datetime.utcnow)

    # 🌟 Móc nối ngược lại bảng User
    owner = relationship("User", back_populates="addresses")

# 5. Bang Giao dich (Transactions)
class Transaction(Base):
    __tablename__ = 'transactions'
    id = Column(Integer, primary_key=True, index=True)
    escrow_id = Column(Integer, unique=True, index=True) 
    product_id = Column(Integer, ForeignKey('products.id'))
    buyer_id = Column(Integer, ForeignKey('users.id'))
    seller_id = Column(Integer, ForeignKey('users.id'))
    
    # Chot don: Luu ID dia chi khach chon luc bam mua
    address_id = Column(Integer, ForeignKey('addresses.id'), nullable=True) 

    tx_hash = Column(String(66), unique=True, nullable=True)
    escrow_status = Column(String(20), default="pending")
    created_at = Column(DateTime, default=datetime.utcnow)
    buyer = relationship("User", foreign_keys=[buyer_id])
    seller = relationship("User", foreign_keys=[seller_id])
    
    # Truyen kem thong tin san pham va dia chi
    product = relationship("Product")
    delivery_address = relationship("Address")

# 6. Bảng Đánh giá (Reviews)
class Review(Base):
    __tablename__ = 'reviews'
    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(Integer, ForeignKey('transactions.id'))
    reviewer_id = Column(Integer, ForeignKey('users.id'))
    rating = Column(Integer, nullable=False)
    comment = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)