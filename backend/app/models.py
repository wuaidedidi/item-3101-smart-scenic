from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    nickname = Column(String(50), default="")
    email = Column(String(100), default="")
    phone = Column(String(20), default="")
    avatar = Column(String(255), default="")
    role = Column(String(20), default="visitor", nullable=False)
    status = Column(Integer, default=1, nullable=False)
    created_at = Column(DateTime, default=datetime.now)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)

    orders = relationship("Order", back_populates="user", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="user", cascade="all, delete-orphan")


class Scenic(Base):
    __tablename__ = "scenics"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    category = Column(String(50), default="自然风光")
    description = Column(Text, default="")
    location = Column(String(200), default="")
    opening_hours = Column(String(100), default="08:00-18:00")
    cover_image = Column(String(255), default="")
    images = Column(Text, default="")
    rating = Column(Float, default=5.0)
    review_count = Column(Integer, default=0)
    status = Column(Integer, default=1)
    sort_order = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.now)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)

    ticket_types = relationship("TicketType", back_populates="scenic", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="scenic", cascade="all, delete-orphan")
    facilities = relationship("Facility", back_populates="scenic", cascade="all, delete-orphan")


class TicketType(Base):
    __tablename__ = "ticket_types"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    scenic_id = Column(Integer, ForeignKey("scenics.id"), nullable=False)
    name = Column(String(100), nullable=False)
    price = Column(Float, nullable=False)
    original_price = Column(Float, default=0)
    description = Column(Text, default="")
    stock = Column(Integer, default=999)
    daily_limit = Column(Integer, default=500)
    status = Column(Integer, default=1)
    created_at = Column(DateTime, default=datetime.now)

    scenic = relationship("Scenic", back_populates="ticket_types")
    orders = relationship("Order", back_populates="ticket_type")


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    order_no = Column(String(64), unique=True, nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    ticket_type_id = Column(Integer, ForeignKey("ticket_types.id"), nullable=False)
    scenic_name = Column(String(100), default="")
    ticket_name = Column(String(100), default="")
    quantity = Column(Integer, default=1)
    total_price = Column(Float, default=0)
    visit_date = Column(String(20), nullable=False)
    contact_name = Column(String(50), default="")
    contact_phone = Column(String(20), default="")
    status = Column(String(20), default="pending")
    created_at = Column(DateTime, default=datetime.now)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)

    user = relationship("User", back_populates="orders")
    ticket_type = relationship("TicketType", back_populates="orders")


class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    scenic_id = Column(Integer, ForeignKey("scenics.id"), nullable=False)
    rating = Column(Integer, default=5)
    content = Column(Text, default="")
    status = Column(Integer, default=1)
    created_at = Column(DateTime, default=datetime.now)

    user = relationship("User", back_populates="reviews")
    scenic = relationship("Scenic", back_populates="reviews")


class Announcement(Base):
    __tablename__ = "announcements"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(200), nullable=False)
    content = Column(Text, default="")
    category = Column(String(50), default="通知")
    cover_image = Column(String(255), default="")
    is_top = Column(Boolean, default=False)
    status = Column(Integer, default=1)
    author_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.now)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)


class Facility(Base):
    __tablename__ = "facilities"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    type = Column(String(50), default="other")
    location = Column(String(200), default="")
    description = Column(Text, default="")
    status = Column(Integer, default=1)
    scenic_id = Column(Integer, ForeignKey("scenics.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.now)

    scenic = relationship("Scenic", back_populates="facilities")
