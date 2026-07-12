FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY ["RiverMonitoring.API/RiverMonitoring.API.csproj", "RiverMonitoring.API/"]
COPY ["RiverMonitoring.Application/RiverMonitoring.Application.csproj", "RiverMonitoring.Application/"]
COPY ["RiverMonitoring.Domain/RiverMonitoring.Domain.csproj", "RiverMonitoring.Domain/"]
COPY ["RiverMonitoring.Infrastructure/RiverMonitoring.Infrastructure.csproj", "RiverMonitoring.Infrastructure/"]

RUN dotnet restore "RiverMonitoring.API/RiverMonitoring.API.csproj"

COPY . .
RUN dotnet publish "RiverMonitoring.API/RiverMonitoring.API.csproj" -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 8080
ENTRYPOINT ["dotnet", "RiverMonitoring.API.dll"]
