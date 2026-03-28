# AMR Robot Management System - Backend

FastAPI-based backend for AMR Robot Management System.

## Setup

### 1. Create Virtual Environment

```bash
python -m venv venv
```

### 2. Activate Virtual Environment

**Windows:**
```bash
venv\Scripts\activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Run Application

```bash
python -m app.main
```

Or with uvicorn:

```bash
uvicorn app.main:app --reload
```

## API Documentation

Once running, access:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI application entry
│   ├── config.py            # Configuration settings
│   ├── database.py          # Database setup
│   ├── models/              # SQLAlchemy models
│   ├── schemas/             # Pydantic schemas
│   ├── api/                 # API routes
│   ├── services/            # Business logic
│   └── utils/               # Utility functions
├── requirements.txt
└── README.md
```

## Database Models

- **AmrRobot**: Robot entities
- **Mission**: Tasks assigned to robots
- **MissionStep**: Individual mission steps
- **NavigationRoute**: Planned routes
- **Waypoint**: Map coordinates
- **Zone**: Map zones with rules
- **MapLayout**: Facility map
- **TelemetryRecord**: Robot telemetry data
- **User**: System users
- **Role**: User roles and permissions
- **Alarm**: System alarms
- **ChargingStation**: Charging stations
- **SystemConfig**: Global configuration
- **Report**: Analytics reports
