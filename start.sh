#!/bin/bash

# ============================================================
#  AI River Monitoring DSS – Government of India
#  AI-Powered Smart River Monitoring & Decision Support System
#  Developed by: IIT BHU  |  CPCB / IS:10500 Compliant
# ============================================================

ROOT="$(cd "$(dirname "$0")" && pwd)"
BACKEND="$ROOT/Backend/RiverMonitoring.API"
FRONTEND="$ROOT/Frontend/river-monitoring-ui"

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${CYAN}"
echo "╔════════════════════════════════════════════════════════════╗"
echo "║   AI River Monitoring DSS — Government of India           ║"
echo "║   CPCB / IS:10500 / MoEFCC Compliant                      ║"
echo "║   Developed at IIT BHU                                     ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# ── Cleanup on exit ────────────────────────────────────────────
cleanup() {
    echo -e "\n${YELLOW}Stopping services...${NC}"
    kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null
    wait "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null
    echo -e "${GREEN}All services stopped.${NC}"
    exit 0
}
trap cleanup SIGINT SIGTERM


# ── Check required tools ───────────────────────────────────────
check_tool() {
    if ! command -v "$1" &>/dev/null; then
        echo -e "${RED}ERROR: '$1' not found. Please install it.${NC}"
        exit 1
    fi
}
check_tool dotnet
check_tool node
check_tool npm
check_tool psql

# ── Check PostgreSQL ───────────────────────────────────────────
echo -e "${YELLOW}Checking PostgreSQL connection...${NC}"
if ! psql -h 127.0.0.1 -U postgres -c '\q' 2>/dev/null; then
    echo -e "${RED}ERROR: Cannot connect to PostgreSQL at 127.0.0.1:5432${NC}"
    echo -e "${YELLOW}Please ensure PostgreSQL is running with user 'postgres'.${NC}"
    exit 1
fi
echo -e "${GREEN}PostgreSQL: Connected${NC}"

# ── Kill any process on port 5000 ─────────────────────────────
if lsof -ti:5000 &>/dev/null; then
    echo -e "${YELLOW}Port 5000 in use — releasing...${NC}"
    fuser -k 5000/tcp 2>/dev/null
    sleep 1
fi

# ── Frontend: install dependencies if missing ──────────────────
if [ ! -d "$FRONTEND/node_modules" ]; then
    echo -e "${YELLOW}Installing frontend dependencies...${NC}"
    cd "$FRONTEND" && npm install --silent
fi

# ── Start Backend ──────────────────────────────────────────────
echo -e "${GREEN}[BACKEND]${NC} Starting ASP.NET Core 10 on http://localhost:5000"
cd "$BACKEND"
dotnet run --urls "http://localhost:5000" 2>&1 | while IFS= read -r line; do
    echo -e "${GREEN}[API]${NC} $line"
done &
BACKEND_PID=$!

# ── Wait for backend to be ready ──────────────────────────────
echo -e "${YELLOW}Waiting for API to come online...${NC}"
for i in $(seq 1 40); do
    if curl -s "http://localhost:5000/api/health" > /dev/null 2>&1; then
        echo -e "${GREEN}[BACKEND]${NC} API is online"
        break
    fi
    if [ $i -eq 40 ]; then
        echo -e "${RED}Backend did not start in time. Check logs above.${NC}"
        exit 1
    fi
    sleep 1
done

# ── Start Frontend ─────────────────────────────────────────────
echo -e "${BLUE}[FRONTEND]${NC} Starting React + Vite on http://localhost:5173"
cd "$FRONTEND"
npm run dev 2>&1 | while IFS= read -r line; do
    echo -e "${BLUE}[UI]${NC} $line"
done &
FRONTEND_PID=$!

# ── Ready ──────────────────────────────────────────────────────
sleep 2
echo ""
echo -e "${CYAN}╔══════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║  SYSTEM READY                                            ║${NC}"
echo -e "${CYAN}║                                                          ║${NC}"
echo -e "${CYAN}║  Dashboard   →  http://localhost:5173                    ║${NC}"
echo -e "${CYAN}║  API         →  http://localhost:5000                    ║${NC}"
echo -e "${CYAN}║  Swagger     →  http://localhost:5000/swagger            ║${NC}"
echo -e "${CYAN}║  Health      →  http://localhost:5000/api/health         ║${NC}"
echo -e "${CYAN}║                                                          ║${NC}"
echo -e "${CYAN}║  Default Login:  admin@riverdss.gov.in / Admin@Gov2024   ║${NC}"
echo -e "${CYAN}║                                                          ║${NC}"
echo -e "${CYAN}║  Press Ctrl+C to stop all services                       ║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════════════════╝${NC}"
echo ""

# ── Keep alive ─────────────────────────────────────────────────
wait "$BACKEND_PID" "$FRONTEND_PID"
