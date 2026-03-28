from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import init_db
import uvicorn
import asyncio
from app.services.simulator import start_simulator, stop_simulator

# Create FastAPI app
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="AMR Robot Management System API"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_event():
    """Initialize database and start simulator on startup"""
    init_db()
    asyncio.create_task(start_simulator())
    print(f"[OK] Database initialized")
    print(f"[SIMULATOR] Robot simulator started")
    print(f"[STARTED] {settings.PROJECT_NAME} v{settings.VERSION} started")


@app.on_event("shutdown")
async def shutdown_event():
    """Stop simulator on shutdown"""
    stop_simulator()


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "AMR Robot Management System API",
        "version": settings.VERSION,
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


# Import and include routers
from app.api.routes import robots, missions, maps, reports, alarms, maintenance, users, auth, system_config, navigation, mission_orders

app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["Authentication"])
app.include_router(robots.router, prefix=f"{settings.API_V1_STR}/robots", tags=["Robots"])
app.include_router(missions.router, prefix=f"{settings.API_V1_STR}/missions", tags=["Missions"])
app.include_router(mission_orders.router, prefix=f"{settings.API_V1_STR}", tags=["Mission Orders"])
app.include_router(maps.router, prefix=f"{settings.API_V1_STR}/maps", tags=["Maps"])
app.include_router(navigation.router, prefix=f"{settings.API_V1_STR}/routes", tags=["Navigation Routes"])
app.include_router(reports.router, prefix=f"{settings.API_V1_STR}/reports", tags=["Reports"])
app.include_router(alarms.router, prefix=f"{settings.API_V1_STR}/alarms", tags=["Alarms"])
app.include_router(maintenance.router, prefix=f"{settings.API_V1_STR}/maintenance", tags=["Maintenance"])
app.include_router(users.router, prefix=f"{settings.API_V1_STR}/users", tags=["Users"])
app.include_router(system_config.router, prefix=f"{settings.API_V1_STR}/config", tags=["System Config"])


if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
