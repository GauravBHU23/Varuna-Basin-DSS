#!/bin/bash
set -e

AZURE_APP_NAME="varuna-basin-dss"
RESOURCE_GROUP="RiverMonitoringDSS"
LOCATION="centralindia"
PLAN_NAME="RiverDSSPlan"
NEON_CONN="Host=ep-holy-voice-atpr7s6u.c-9.us-east-1.aws.neon.tech;Database=neondb;Username=neondb_owner;Password=npg_vcRL1Ob6Dlzn;SSL Mode=Require;Trust Server Certificate=true"

echo "============================================"
echo " Varuna Basin DSS — Azure Deployment"
echo " IIT BHU | Govt. of India"
echo "============================================"

# Step 1: Azure login
echo ""
echo "[1/4] Logging into Azure..."
az login

# Step 2: Create Azure resources
echo ""
echo "[2/4] Creating Azure resources..."

az group create \
  --name "$RESOURCE_GROUP" \
  --location "$LOCATION" \
  --output none 2>/dev/null && echo "  Resource group: created" || echo "  Resource group: already exists"

az appservice plan create \
  --name "$PLAN_NAME" \
  --resource-group "$RESOURCE_GROUP" \
  --sku B1 \
  --is-linux \
  --output none 2>/dev/null && echo "  App Service Plan B1: created" || echo "  App Service Plan: already exists"

az webapp create \
  --name "$AZURE_APP_NAME" \
  --resource-group "$RESOURCE_GROUP" \
  --plan "$PLAN_NAME" \
  --runtime "DOTNETCORE|10.0" \
  --output none 2>/dev/null && echo "  Web App: created" || echo "  Web App: already exists"

# Step 3: Set environment variables
echo ""
echo "[3/4] Setting environment variables on Azure..."
az webapp config appsettings set \
  --name "$AZURE_APP_NAME" \
  --resource-group "$RESOURCE_GROUP" \
  --output none \
  --settings \
    ASPNETCORE_ENVIRONMENT=Production \
    "ConnectionStrings__DefaultConnection=$NEON_CONN" \
    "Jwt__Key=RiverMonitoringDSS_SuperSecretKey_2024_IITBHUProject_MustBe32CharsOrMore" \
    Jwt__Issuer=RiverMonitoringDSS \
    Jwt__Audience=RiverMonitoringDSS_Users \
    Jwt__ExpiryHours=8 \
    Email__Host=smtp.gmail.com \
    Email__Port=587 \
    Email__Username=gauravkum1275@gmail.com \
    Email__Password=ztatvdjdylkujkdk \
    Email__From=gauravkum1275@gmail.com \
    "Email__SenderName=Varuna Basin DSS — IIT BHU" \
    "AllowedOrigins=https://${AZURE_APP_NAME}.azurewebsites.net"
echo "  Environment variables set ✓"

# Step 4: Deploy zip
echo ""
echo "[4/4] Deploying application..."
az webapp deploy \
  --name "$AZURE_APP_NAME" \
  --resource-group "$RESOURCE_GROUP" \
  --src-path "/home/gaurav-kumar/Desktop/AI RIVER MONITORING DSS/Backend/deploy.zip" \
  --type zip

echo ""
echo "============================================"
echo " DEPLOYED SUCCESSFULLY!"
echo ""
echo " Live URL: https://$AZURE_APP_NAME.azurewebsites.net"
echo ""
echo " Admin Login:"
echo "   Email:    admin@riverdss.gov.in"
echo "   Password: Admin@Gov2024"
echo "============================================"
