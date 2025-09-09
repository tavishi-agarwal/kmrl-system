from fastapi import FastAPI, APIRouter, HTTPException, Depends, File, UploadFile, Cookie, Response
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import json
import aiohttp
from emergentintegrations.llm.chat import LlmChat, UserMessage
import hashlib
import pandas as pd
import io

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()

# Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    picture: Optional[str] = None
    role: str = "supervisor"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Session(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Train(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    train_number: str
    model: str
    status: str = "available"  # available, maintenance, in_service, out_of_service
    last_service_date: Optional[datetime] = None
    next_service_due: Optional[datetime] = None
    mileage: int = 0
    reliability_score: float = 100.0
    cost_per_km: float = 2.5
    branding_priority: int = 1  # 1-5, 5 being highest priority
    fitness_status: str = "fit"  # fit, needs_attention, critical
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Schedule(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    date: str  # YYYY-MM-DD format
    shift: str  # morning, afternoon, evening, night
    route: str
    train_id: str
    supervisor_id: str
    status: str = "scheduled"  # scheduled, in_progress, completed, cancelled
    priority_score: float = 0.0
    ai_recommendation: Optional[str] = None
    manual_override: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DataUpload(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    filename: str
    source: str  # maximo, iot, uns, manual
    data: Dict[str, Any]
    processed: bool = False
    uploaded_by: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OptimizationRequest(BaseModel):
    date: str
    constraints: Optional[Dict[str, Any]] = None
    preferences: Optional[Dict[str, Any]] = None

# Auth helpers
async def get_current_user(session_token: str = Cookie(None), credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = None
    if session_token:
        token = session_token
    elif credentials:
        token = credentials.credentials
    
    if not token:
        raise HTTPException(status_code=401, detail="No authentication token provided")
    
    session = await db.sessions.find_one({"session_token": token})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    # Handle datetime comparison
    expires_at = session["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at.replace('Z', '+00:00'))
    
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    
    user = await db.users.find_one({"id": session["user_id"]})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    # Convert datetime strings back to datetime objects for Pydantic
    if isinstance(user.get('created_at'), str):
        user['created_at'] = datetime.fromisoformat(user['created_at'].replace('Z', '+00:00'))
    
    return User(**user)

# Auth endpoints
@api_router.post("/auth/session")
async def create_session(session_id: str, response: Response):
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": session_id}
            ) as resp:
                if resp.status != 200:
                    logger.error(f"Invalid session ID: {session_id}, status: {resp.status}")
                    raise HTTPException(status_code=400, detail="Invalid session ID")
                
                user_data = await resp.json()
                logger.info(f"Retrieved user data for: {user_data.get('email')}")
        
        # Check if user exists
        existing_user = await db.users.find_one({"email": user_data["email"]})
        if not existing_user:
            user = User(
                email=user_data["email"],
                name=user_data["name"],
                picture=user_data.get("picture")
            )
            user_dict = user.dict()
            # Convert datetime to ISO string for MongoDB
            user_dict['created_at'] = user_dict['created_at'].isoformat()
            await db.users.insert_one(user_dict)
            user_id = user.id
            logger.info(f"Created new user: {user.email}")
        else:
            user_id = existing_user["id"]
            logger.info(f"Found existing user: {existing_user['email']}")
        
        # Create session
        session_token = user_data["session_token"]
        expires_at = datetime.now(timezone.utc) + timedelta(days=7)
        
        session_obj = Session(
            user_id=user_id,
            session_token=session_token,
            expires_at=expires_at
        )
        
        session_dict = session_obj.dict()
        # Convert datetime to ISO string for MongoDB
        session_dict['expires_at'] = session_dict['expires_at'].isoformat()
        session_dict['created_at'] = session_dict['created_at'].isoformat()
        
        await db.sessions.insert_one(session_dict)
        logger.info(f"Created session for user: {user_id}")
        
        # Set HTTP-only cookie
        response.set_cookie(
            key="session_token",
            value=session_token,
            httponly=True,
            secure=False,  # Change to False for development
            samesite="lax",  # Change from "none" to "lax"
            max_age=7*24*60*60,
            path="/"
        )
        
        return {
            "message": "Session created successfully", 
            "user": {
                "email": user_data["email"], 
                "name": user_data["name"],
                "id": user_id
            },
            "session_token": session_token  # Return token in response
        }
    except Exception as e:
        logger.error(f"Session creation failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Session creation failed: {str(e)}")

@api_router.post("/auth/logout")
async def logout(response: Response, current_user: User = Depends(get_current_user)):
    # Remove session from database
    await db.sessions.delete_many({"user_id": current_user.id})
    
    # Clear cookie
    response.delete_cookie(key="session_token", path="/")
    
    return {"message": "Logged out successfully"}

@api_router.get("/auth/me")
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    return current_user

# Train management endpoints
@api_router.get("/trains", response_model=List[Train])
async def get_trains(current_user: User = Depends(get_current_user)):
    trains = await db.trains.find().to_list(1000)
    return [Train(**train) for train in trains]

@api_router.post("/trains", response_model=Train)
async def create_train(train_data: Train, current_user: User = Depends(get_current_user)):
    await db.trains.insert_one(train_data.dict())
    return train_data

@api_router.put("/trains/{train_id}", response_model=Train)
async def update_train(train_id: str, train_data: Train, current_user: User = Depends(get_current_user)):
    await db.trains.update_one({"id": train_id}, {"$set": train_data.dict()})
    return train_data

# Schedule management endpoints
@api_router.get("/schedules", response_model=List[Schedule])
async def get_schedules(date: str = None, current_user: User = Depends(get_current_user)):
    query = {}
    if date:
        query["date"] = date
    schedules = await db.schedules.find(query).to_list(1000)
    return [Schedule(**schedule) for schedule in schedules]

@api_router.post("/schedules", response_model=Schedule)
async def create_schedule(schedule_data: Schedule, current_user: User = Depends(get_current_user)):
    schedule_data.supervisor_id = current_user.id
    await db.schedules.insert_one(schedule_data.dict())
    return schedule_data

# Data upload endpoints
@api_router.post("/upload/maximo")
async def upload_maximo_data(file: UploadFile = File(...), current_user: User = Depends(get_current_user)):
    contents = await file.read()
    
    try:
        # Try to parse as CSV
        df = pd.read_csv(io.StringIO(contents.decode('utf-8')))
        data = df.to_dict('records')
    except:
        try:
            # Try to parse as JSON
            data = json.loads(contents.decode('utf-8'))
        except:
            raise HTTPException(status_code=400, detail="Invalid file format. Please upload CSV or JSON.")
    
    upload_record = DataUpload(
        filename=file.filename,
        source="maximo",
        data={"records": data},
        uploaded_by=current_user.id
    )
    
    await db.data_uploads.insert_one(upload_record.dict())
    
    # Process Maximo data to update train status
    await process_maximo_data(data)
    
    return {"message": f"Successfully uploaded {len(data)} records from Maximo", "upload_id": upload_record.id}

@api_router.post("/upload/iot")
async def upload_iot_data(data: Dict[str, Any], current_user: User = Depends(get_current_user)):
    upload_record = DataUpload(
        filename="iot_sensor_data.json",
        source="iot",
        data=data,
        uploaded_by=current_user.id
    )
    
    await db.data_uploads.insert_one(upload_record.dict())
    await process_iot_data(data)
    
    return {"message": "IoT data uploaded successfully", "upload_id": upload_record.id}

# AI Optimization endpoint
@api_router.post("/optimize")
async def optimize_schedule(request: OptimizationRequest, current_user: User = Depends(get_current_user)):
    # Get all trains
    trains = await db.trains.find({"status": "available"}).to_list(1000)
    
    # Get existing schedules for the date
    existing_schedules = await db.schedules.find({"date": request.date}).to_list(1000)
    
    # Prepare data for AI analysis
    context = {
        "date": request.date,
        "available_trains": len(trains),
        "existing_schedules": len(existing_schedules),
        "constraints": request.constraints or {},
        "preferences": request.preferences or {}
    }
    
    # Use Claude Sonnet 4 for optimization
    chat = LlmChat(
        api_key=os.environ.get('EMERGENT_LLM_KEY'),
        session_id=f"optimize_{request.date}_{current_user.id}",
        system_message="""You are an AI expert for KMRL train induction planning. 
        Analyze train data and provide optimized scheduling recommendations based on:
        1. Service readiness and maintenance status
        2. Historical reliability scores
        3. Cost efficiency per kilometer
        4. Branding priority requirements
        5. Fitness status from IoT sensors
        
        Provide structured recommendations with explanations."""
    ).with_model("anthropic", "claude-3-7-sonnet-20250219")
    
    user_message = UserMessage(
        text=f"""Optimize train induction schedule for {request.date}.
        
        Available trains: {len(trains)}
        Current schedules: {len(existing_schedules)}
        
        Train data summary:
        - Total fleet: {len(trains)} trains
        - Average reliability: {sum(t.get('reliability_score', 100) for t in trains) / len(trains) if trains else 0:.1f}%
        
        Please provide:
        1. Recommended train assignments
        2. Priority ranking explanation  
        3. Risk factors to consider
        4. Alternative options if primary choice unavailable
        
        Context: {json.dumps(context, indent=2)}"""
    )
    
    try:
        ai_response = await chat.send_message(user_message)
        
        # Store AI recommendation
        recommendation = {
            "id": str(uuid.uuid4()),
            "date": request.date,
            "ai_response": ai_response,
            "context": context,
            "created_by": current_user.id,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        await db.ai_recommendations.insert_one(recommendation)
        
        return {
            "recommendation": ai_response,
            "context": context,
            "recommendation_id": recommendation["id"]
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI optimization failed: {str(e)}")

# Helper functions
async def process_maximo_data(data):
    """Process IBM Maximo export data to update train information"""
    for record in data:
        if 'train_number' in record:
            train_number = record['train_number']
            update_data = {}
            
            if 'status' in record:
                update_data['status'] = record['status']
            if 'last_service_date' in record:
                update_data['last_service_date'] = record['last_service_date']
            if 'mileage' in record:
                update_data['mileage'] = int(record['mileage'])
            
            await db.trains.update_one(
                {"train_number": train_number},
                {"$set": update_data},
                upsert=True
            )

async def process_iot_data(data):
    """Process IoT sensor data to update train fitness status"""
    for train_id, sensor_data in data.items():
        fitness_status = "fit"
        reliability_adjustment = 0
        
        # Analyze sensor readings
        if sensor_data.get('temperature', 0) > 80:
            fitness_status = "needs_attention"
            reliability_adjustment = -5
        
        if sensor_data.get('vibration', 0) > 10:
            fitness_status = "critical"
            reliability_adjustment = -15
        
        await db.trains.update_one(
            {"id": train_id},
            {
                "$set": {
                    "fitness_status": fitness_status,
                    "last_sensor_update": datetime.now(timezone.utc).isoformat()
                },
                "$inc": {"reliability_score": reliability_adjustment}
            }
        )

# Dashboard data endpoint
@api_router.get("/dashboard")
async def get_dashboard_data(current_user: User = Depends(get_current_user)):
    # Get summary statistics
    total_trains = await db.trains.count_documents({})
    available_trains = await db.trains.count_documents({"status": "available"})
    maintenance_trains = await db.trains.count_documents({"status": "maintenance"})
    
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    today_schedules = await db.schedules.count_documents({"date": today})
    
    # Get recent uploads
    recent_uploads = await db.data_uploads.find().sort("created_at", -1).limit(5).to_list(5)
    
    # Get trains needing attention
    critical_trains = await db.trains.find({"fitness_status": "critical"}).to_list(10)
    
    return {
        "summary": {
            "total_trains": total_trains,
            "available_trains": available_trains,
            "maintenance_trains": maintenance_trains,
            "today_schedules": today_schedules
        },
        "recent_uploads": recent_uploads,
        "critical_trains": critical_trains
    }

# Initialize sample data
@api_router.post("/init-sample-data")
async def initialize_sample_data(current_user: User = Depends(get_current_user)):
    # Check if data already exists
    existing_trains = await db.trains.count_documents({})
    if existing_trains > 0:
        return {"message": "Sample data already exists"}
    
    # Create sample trains
    sample_trains = [
        Train(train_number="KM001", model="Alstom Metropolis", reliability_score=95.5, cost_per_km=2.3, branding_priority=5),
        Train(train_number="KM002", model="Alstom Metropolis", reliability_score=88.2, cost_per_km=2.5, branding_priority=3),
        Train(train_number="KM003", model="Alstom Metropolis", reliability_score=92.1, cost_per_km=2.4, branding_priority=4),
        Train(train_number="KM004", model="Alstom Metropolis", reliability_score=87.8, cost_per_km=2.6, branding_priority=2),
        Train(train_number="KM005", model="Alstom Metropolis", reliability_score=94.3, cost_per_km=2.2, branding_priority=5),
    ]
    
    for train in sample_trains:
        await db.trains.insert_one(train.dict())
    
    return {"message": f"Created {len(sample_trains)} sample trains"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()