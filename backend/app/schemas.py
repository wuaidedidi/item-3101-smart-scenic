from pydantic import BaseModel, field_validator
from typing import Optional
import re


class ApiResponse(BaseModel):
    code: int = 200
    message: str = "success"
    data: Optional[object] = None


class LoginRequest(BaseModel):
    username: str
    password: str

    @field_validator("username")
    @classmethod
    def username_not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("用户名不能为空")
        return v.strip()

    @field_validator("password")
    @classmethod
    def password_not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("密码不能为空")
        return v.strip()


class RegisterRequest(BaseModel):
    username: str
    password: str
    nickname: Optional[str] = ""
    email: Optional[str] = ""
    phone: Optional[str] = ""

    @field_validator("username")
    @classmethod
    def username_valid(cls, v):
        if not v or not v.strip():
            raise ValueError("用户名不能为空")
        v = v.strip()
        if len(v) < 3 or len(v) > 20:
            raise ValueError("用户名长度需在3-20个字符之间")
        return v

    @field_validator("password")
    @classmethod
    def password_valid(cls, v):
        if not v or not v.strip():
            raise ValueError("密码不能为空")
        if len(v) < 6:
            raise ValueError("密码长度不能少于6位")
        return v

    @field_validator("email")
    @classmethod
    def email_valid(cls, v):
        if v and v.strip():
            if not re.match(r'^[\w\.-]+@[\w\.-]+\.\w+$', v.strip()):
                raise ValueError("邮箱格式不正确")
            return v.strip()
        return ""

    @field_validator("phone")
    @classmethod
    def phone_valid(cls, v):
        if v and v.strip():
            if not re.match(r'^1[3-9]\d{9}$', v.strip()):
                raise ValueError("手机号格式不正确")
            return v.strip()
        return ""


class UserUpdate(BaseModel):
    nickname: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    avatar: Optional[str] = None

    @field_validator("email")
    @classmethod
    def email_valid(cls, v):
        if v and v.strip():
            if not re.match(r'^[\w\.-]+@[\w\.-]+\.\w+$', v.strip()):
                raise ValueError("邮箱格式不正确")
            return v.strip()
        return ""

    @field_validator("phone")
    @classmethod
    def phone_valid(cls, v):
        if v and v.strip():
            if not re.match(r'^1[3-9]\d{9}$', v.strip()):
                raise ValueError("手机号格式不正确")
            return v.strip()
        return ""


class PasswordChange(BaseModel):
    old_password: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def password_valid(cls, v):
        if not v or len(v) < 6:
            raise ValueError("新密码长度不能少于6位")
        return v


class AdminUserUpdate(BaseModel):
    role: Optional[str] = None
    status: Optional[int] = None
    nickname: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None


class ScenicCreate(BaseModel):
    name: str
    category: Optional[str] = "自然风光"
    description: Optional[str] = ""
    location: Optional[str] = ""
    opening_hours: Optional[str] = "08:00-18:00"
    cover_image: Optional[str] = ""
    images: Optional[str] = ""
    status: Optional[int] = 1
    sort_order: Optional[int] = 0

    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("景点名称不能为空")
        return v.strip()


class ScenicUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    opening_hours: Optional[str] = None
    cover_image: Optional[str] = None
    images: Optional[str] = None
    status: Optional[int] = None
    sort_order: Optional[int] = None


class TicketTypeCreate(BaseModel):
    scenic_id: int
    name: str
    price: float
    original_price: Optional[float] = 0
    description: Optional[str] = ""
    stock: Optional[int] = 999
    daily_limit: Optional[int] = 500
    status: Optional[int] = 1

    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("票种名称不能为空")
        return v.strip()

    @field_validator("price")
    @classmethod
    def price_valid(cls, v):
        if v < 0:
            raise ValueError("价格不能为负数")
        return v


class TicketTypeUpdate(BaseModel):
    name: Optional[str] = None
    price: Optional[float] = None
    original_price: Optional[float] = None
    description: Optional[str] = None
    stock: Optional[int] = None
    daily_limit: Optional[int] = None
    status: Optional[int] = None


class OrderCreate(BaseModel):
    ticket_type_id: int
    quantity: int = 1
    visit_date: str
    contact_name: str
    contact_phone: str

    @field_validator("visit_date")
    @classmethod
    def visit_date_valid(cls, v):
        if not v or not v.strip():
            raise ValueError("游览日期不能为空")
        return v.strip()

    @field_validator("contact_name")
    @classmethod
    def contact_name_valid(cls, v):
        if not v or not v.strip():
            raise ValueError("联系人姓名不能为空")
        return v.strip()

    @field_validator("contact_phone")
    @classmethod
    def contact_phone_valid(cls, v):
        if not v or not v.strip():
            raise ValueError("联系电话不能为空")
        v = v.strip()
        if not re.match(r'^1[3-9]\d{9}$', v):
            raise ValueError("联系电话格式不正确")
        return v

    @field_validator("quantity")
    @classmethod
    def quantity_valid(cls, v):
        if v < 1 or v > 10:
            raise ValueError("购票数量需在1-10之间")
        return v


class ReviewCreate(BaseModel):
    scenic_id: int
    rating: int = 5
    content: str = ""

    @field_validator("rating")
    @classmethod
    def rating_valid(cls, v):
        if v < 1 or v > 5:
            raise ValueError("评分需在1-5之间")
        return v

    @field_validator("content")
    @classmethod
    def content_valid(cls, v):
        if not v or not v.strip():
            raise ValueError("评价内容不能为空")
        if len(v) > 500:
            raise ValueError("评价内容不能超过500字")
        return v.strip()


class AnnouncementCreate(BaseModel):
    title: str
    content: str = ""
    category: Optional[str] = "通知"
    cover_image: Optional[str] = ""
    is_top: Optional[bool] = False
    status: Optional[int] = 1

    @field_validator("title")
    @classmethod
    def title_not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("标题不能为空")
        return v.strip()


class AnnouncementUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    category: Optional[str] = None
    cover_image: Optional[str] = None
    is_top: Optional[bool] = None
    status: Optional[int] = None


class FacilityCreate(BaseModel):
    name: str
    type: Optional[str] = "other"
    location: Optional[str] = ""
    description: Optional[str] = ""
    status: Optional[int] = 1
    scenic_id: Optional[int] = None

    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("设施名称不能为空")
        return v.strip()


class FacilityUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None
    location: Optional[str] = None
    description: Optional[str] = None
    status: Optional[int] = None
    scenic_id: Optional[int] = None
