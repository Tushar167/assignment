from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from datetime import datetime, timedelta
from typing import Optional
import hashlib
import json
import base64
import jwt
from database import connect_to_db, disconnect_from_db
from models import User
from config import SECRET_KEY, ALGORITHM, GOOGLE_CLIENT_ID

app = FastAPI(title="Login API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    connect_to_db()
    print("🚀 FastAPI server started!")

@app.on_event("shutdown")
async def shutdown_event():
    disconnect_from_db()
    print("👋 FastAPI server stopped")

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class GoogleLoginRequest(BaseModel):
    token: str 

class UserResponse(BaseModel):
    message: str
    token: Optional[str] = None
    user: Optional[dict] = None
    status_code: int


def parse_google_jwt(token: str) -> dict:
    try:
        parts = token.split('.')
        if len(parts) != 3:
            raise ValueError("Invalid JWT format")
        
        payload = parts[1]
        
        padding = 4 - len(payload) % 4
        if padding != 4:
            payload += '=' * padding
        
        decoded_bytes = base64.urlsafe_b64decode(payload)
        decoded_str = decoded_bytes.decode('utf-8')
        
        user_data = json.loads(decoded_str)
        
        return user_data
    except Exception as e:
        print(f"Error parsing Google JWT: {e}")
        raise HTTPException(status_code=400, detail="Invalid Google token")

def create_backend_token(email: str) -> str:
    payload = {
        "email": email,
        "exp": datetime.utcnow() + timedelta(days=7)
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
    return token


@app.post("/login", response_model=UserResponse)
async def login(request: LoginRequest):
    try:
        password = request.password
        
        user = User.objects(email=request.email).first()
        
        if user:
            if user.password != password:
                raise HTTPException(status_code=401, detail="Invalid password")
            
            user.last_login = datetime.utcnow()
            user.save()
            
            backend_token = create_backend_token(user.email)
            
            return UserResponse(
                message="Login successful",
                token=backend_token,
                user=user.to_dict(),    
                status_code=200,
            )
        else:
            new_user = User(
                email=request.email,
                password=password,
                email_verified=False,
            )
            new_user.save()
            
            backend_token = create_backend_token(new_user.email)
            
            return UserResponse(
                message="User created and logged in successfully",
                token=backend_token,
                user=new_user.to_dict(),
                status_code=200,
            )
            
    except HTTPException as he:
        raise he
    except Exception as e:
        print(f"Error in login: {e}")
        raise HTTPException(status_code=500, detail=f"Server error: {str(e)}")

@app.post("/googleLogin", response_model=UserResponse)
async def google_login(request: GoogleLoginRequest):
    try:
        print(request.token,"token")
        google_user_data = parse_google_jwt(request.token)
        
        google_id = google_user_data.get('sub')
        email = google_user_data.get('email')
  
        
        if not google_id or not email:
            raise HTTPException(status_code=400, detail="Invalid Google token data")
        
        print(f"✓ Parsed Google token - Email: {email}")
        
        user = User.objects(email=email).first()
        
        if not user:
            user = User(
                email=email,
                google_id=google_id,
                email_verified=True,
            )
            user.save()
            
            print(f"✓ Created new user: {email}")
        
        backend_token = create_backend_token(email)
        
        return UserResponse(
            message="Login successful",
            token=backend_token,
            user=user.to_dict(),
            status_code=200,
        )
    except HTTPException as he:
        raise he
    except Exception as e:
        print(f"Error in google login: {e}")
        raise HTTPException(status_code=500, detail=f"Server error: {str(e)}")