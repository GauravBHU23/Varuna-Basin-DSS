# AI-Powered Smart River Monitoring & Decision Support System

**IIT BHU | MCA Project | Government-Level DSS**

---

## Project Overview

A full-stack, production-ready AI/DSS platform for real-time river water quality monitoring with intelligent decision support, GIS mapping, alert management and automated reporting.

## Technology Stack

| Layer | Technology |
|---|---|
| Backend | ASP.NET Core 8 (Clean Architecture) |
| Frontend | React 18 + Vite |
| Database | PostgreSQL 16 |
| ORM | Entity Framework Core 8 |
| Authentication | JWT Bearer Tokens |
| Real-time | SignalR WebSockets |
| Maps | Leaflet + OpenStreetMap |
| Charts | Chart.js + react-chartjs-2 |
| AI/DSS | Rule-based Decision Engine (DssEngine.cs) |
| Containerization | Docker + Docker Compose |

## Architecture (Clean Architecture)

```
Frontend (React + Vite)
        │
        ▼ REST API + SignalR
ASP.NET Core Web API
        ├── JWT Authentication
        ├── Controllers (Auth, River, Sensor, Dashboard, Alert, Report)
        ├── SignalR Hub (Real-time live data)
        ├── Background Service (Sensor Simulator)
        │
        ├── Application Layer (DTOs, Interfaces, DSS Engine)
        ├── Domain Layer (Entities, Enums)
        └── Infrastructure Layer (EF Core, Repositories, Services)
                │
                ▼
        PostgreSQL Database
```

## Features

- **Live Monitoring** – Real-time sensor data via SignalR WebSockets
- **AI/DSS Engine** – Rule-based water quality analysis with recommendations
- **GIS Map** – Interactive Leaflet/OpenStreetMap with pollution heatmap
- **Alert System** – Automatic threshold-based alerts (pH, DO, TDS, Turbidity, BOD)
- **Reports** – Generate and download analytical reports
- **JWT Auth** – Role-based access (Admin / Scientist / Officer)
- **Sensor Simulator** – Auto-generates realistic sensor data every 10 seconds
- **Water Quality Score** – 0–100 score with Excellent/Good/Fair/Poor/VeryPoor index

## Water Quality Parameters

| Parameter | Safe Range | Unit |
|---|---|---|
| pH | 6.5 – 8.5 | pH |
| Dissolved Oxygen | 5 – 14 | mg/L |
| TDS | 0 – 500 | mg/L |
| Temperature | 0 – 30 | °C |
| Turbidity | 0 – 4 | NTU |
| BOD | 0 – 3 | mg/L |
| Nitrate | 0 – 10 | mg/L |
| Phosphate | 0 – 0.1 | mg/L |

## Quick Start

### Prerequisites
- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- [Node.js 20+](https://nodejs.org/)
- [PostgreSQL 16](https://www.postgresql.org/)

### Backend Setup

```bash
cd Backend

# Update connection string in RiverMonitoring.API/appsettings.json

# Install EF Core tools
dotnet tool install --global dotnet-ef

# Create and apply migrations
cd RiverMonitoring.API
dotnet ef migrations add InitialCreate --project ../RiverMonitoring.Infrastructure
dotnet ef database update --project ../RiverMonitoring.Infrastructure

# Run backend (auto-seeds database on first run)
dotnet run --project RiverMonitoring.API
# API available at: http://localhost:5000
# Swagger UI: http://localhost:5000/swagger
```

### Frontend Setup

```bash
cd Frontend/river-monitoring-ui
npm install
npm run dev
# App available at: http://localhost:5173
```

### Docker (All-in-one)

```bash
docker-compose up --build
# App: http://localhost:5173
# API: http://localhost:5000
# Swagger: http://localhost:5000/swagger
```

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@riverdss.in | Admin@123 |
| Scientist | scientist@riverdss.in | Science@123 |
| Government Officer | officer@riverdss.in | Officer@123 |

## API Endpoints

```
POST   /api/auth/login              Login
GET    /api/river                   List rivers
POST   /api/river                   Add river
GET    /api/river/map               GIS map data
GET    /api/sensor                  List sensors
GET    /api/dashboard/summary       Dashboard stats
GET    /api/dashboard/trend/{id}    7-day trend
GET    /api/dashboard/ai-recommendations/{id}  AI/DSS analysis
POST   /api/dashboard/readings      Submit reading
GET    /api/alert                   List alerts
PATCH  /api/alert/{id}/resolve      Resolve alert
POST   /api/report/generate         Generate report
GET    /api/report/{id}/download    Download report
WS     /hubs/monitoring             SignalR hub
```

## Project Structure

```
AI-River-Monitoring-DSS/
├── Backend/
│   ├── RiverMonitoring.Domain/         Entities, Enums
│   ├── RiverMonitoring.Application/    DTOs, Interfaces, DSS Engine
│   ├── RiverMonitoring.Infrastructure/ EF Core, Repositories, Auth, Email
│   └── RiverMonitoring.API/            Controllers, Middleware, SignalR Hub
├── Frontend/
│   └── river-monitoring-ui/            React + Vite SPA
│       ├── src/pages/                  Login, Dashboard, Rivers, Sensors,
│       │                               Monitoring, GisMap, Alerts, Reports, Users
│       ├── src/components/             Sidebar, Navbar, Charts, Map, Cards
│       ├── src/api/                    Axios API clients
│       └── src/context/               Auth context
├── Database/
│   ├── Scripts/                        PostgreSQL DDL & seed data
│   └── SeedData/                       Bulk sensor data generator
├── docker-compose.yml
└── README.md
```

## Resume Description

> **AI-Powered Smart River Monitoring & Decision Support System**
> 
> Developed a government-level DSS using ASP.NET Core 8 (Clean Architecture), React+Vite, PostgreSQL, JWT Authentication and SignalR for real-time monitoring. Implemented an AI/Rule-based Decision Engine for water quality assessment (pH, DO, TDS, Turbidity, BOD) with automated alerts, GIS mapping (Leaflet/OpenStreetMap), trend analytics and PDF/text report generation. Deployed with Docker Compose.

## Cost: ₹0

All technologies used are 100% free and open-source.
