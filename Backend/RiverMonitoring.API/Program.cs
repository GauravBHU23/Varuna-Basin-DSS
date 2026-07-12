using System.Text;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using RiverMonitoring.Application.Interfaces;
using RiverMonitoring.API.Hubs;
using RiverMonitoring.API.Middleware;
using RiverMonitoring.Infrastructure.Authentication;
using RiverMonitoring.Infrastructure.Data;
using RiverMonitoring.Infrastructure.Repositories;
using RiverMonitoring.Infrastructure.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(opts =>
    opts.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IRiverService, RiverRepository>();
builder.Services.AddScoped<ISensorService, SensorRepository>();
builder.Services.AddScoped<IAlertService, AlertRepository>();
builder.Services.AddScoped<IWaterQualityService, WaterQualityRepository>();
builder.Services.AddScoped<IReportService, ReportService>();
builder.Services.AddScoped<IEmailService, EmailService>();
builder.Services.AddScoped<IAuditLogService, AuditLogService>();

// Rate limiting: 100 requests/minute per IP (government compliance baseline)
builder.Services.AddRateLimiter(opts =>
{
    opts.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(ctx =>
        RateLimitPartition.GetFixedWindowLimiter(
            ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 100,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));
    opts.RejectionStatusCode = 429;
});

var jwtKey = builder.Configuration["Jwt:Key"]!;
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(opts =>
    {
        opts.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
        opts.Events = new JwtBearerEvents
        {
            OnMessageReceived = ctx =>
            {
                var accessToken = ctx.Request.Query["access_token"];
                var path = ctx.HttpContext.Request.Path;
                if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs"))
                    ctx.Token = accessToken;
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();
builder.Services.AddSignalR();
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "River Monitoring DSS API",
        Version = "v1",
        Description = "AI-Powered Smart River Monitoring & Decision Support System"
    });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme.",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme { Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" } },
            Array.Empty<string>()
        }
    });
});

var allowedOrigins = builder.Configuration["AllowedOrigins"] ?? "http://localhost:5173";
builder.Services.AddCors(opts => opts.AddPolicy("AllowFrontend", policy =>
    policy.WithOrigins(allowedOrigins.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
          .AllowAnyMethod()
          .AllowAnyHeader()
          .AllowCredentials()));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await DbInitializer.SeedAsync(db);
}

app.UseSwagger();
app.UseSwaggerUI(c => c.SwaggerEndpoint("/swagger/v1/swagger.json", "River DSS API v1"));

app.UseMiddleware<ExceptionMiddleware>();
app.UseRateLimiter();
app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();

// Serve React frontend static files in production
app.UseDefaultFiles();
app.UseStaticFiles();

app.MapControllers();
app.MapHub<MonitoringHub>("/hubs/monitoring");

// Health check endpoint — accessible at both /health and /api/health
static async Task<IResult> HealthCheck(AppDbContext db)
{
    try
    {
        await db.Database.CanConnectAsync();
        return Results.Ok(new
        {
            Status = "Healthy",
            Service = "AI River Monitoring DSS",
            Version = "1.0.0",
            Standards = "CPCB / IS:10500 / MoEFCC Compliant",
            Database = "Connected",
            Timestamp = DateTime.UtcNow,
            Uptime = Environment.TickCount64 / 1000
        });
    }
    catch (Exception ex)
    {
        return Results.Json(new
        {
            Status = "Unhealthy",
            Database = "Disconnected",
            Error = ex.Message,
            Timestamp = DateTime.UtcNow
        }, statusCode: 503);
    }
}

app.MapGet("/health",     HealthCheck);
app.MapGet("/api/health", HealthCheck);

// React Router fallback — serve index.html for all non-API routes
app.MapFallbackToFile("index.html");

app.Run();
