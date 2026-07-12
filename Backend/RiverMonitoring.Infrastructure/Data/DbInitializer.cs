using Microsoft.EntityFrameworkCore;
using RiverMonitoring.Domain.Entities;
using RiverMonitoring.Domain.Enums;

namespace RiverMonitoring.Infrastructure.Data;

public static class DbInitializer
{
    public static async Task SeedAsync(AppDbContext context)
    {
        await context.Database.EnsureCreatedAsync();

        // Detect missing AuditLogs table (added after initial schema creation)
        try { await context.AuditLogs.CountAsync(); }
        catch
        {
            await context.Database.EnsureDeletedAsync();
            await context.Database.EnsureCreatedAsync();
        }

        // ════════════════════════════════════════════════════════════════════════
        //  PRODUCTION CLEANUP — Remove ALL simulated / fake data on every startup
        // ════════════════════════════════════════════════════════════════════════
        await context.WaterQualityRecords.ExecuteDeleteAsync();
        await context.Alerts.ExecuteDeleteAsync();
        await context.Users
            .Where(u => u.Email == "scientist@riverdss.in" || u.Email == "officer@riverdss.in"
                     || u.Email == "testofficer@riverdss.in")
            .ExecuteDeleteAsync();
        await context.Sensors
            .ExecuteUpdateAsync(s => s.SetProperty(x => x.LastReadingAt, (DateTime?)null));

        // ════════════════════════════════════════════════════════════════════════
        //  Admin user
        // ════════════════════════════════════════════════════════════════════════
        var existingAdmin = await context.Users.FirstOrDefaultAsync(u => u.Role == UserRole.Admin);
        if (existingAdmin != null)
        {
            existingAdmin.Email      = "admin@riverdss.gov.in";
            existingAdmin.Name       = "System Administrator";
            existingAdmin.Department = "Varuna Basin Water Monitoring Authority — IIT BHU";
            await context.SaveChangesAsync();
        }
        else
        {
            context.Users.Add(new User
            {
                Name         = "System Administrator",
                Email        = "admin@riverdss.gov.in",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@Gov2024"),
                Role         = UserRole.Admin,
                Department   = "Varuna Basin Water Monitoring Authority — IIT BHU"
            });
            await context.SaveChangesAsync();
        }

        // ════════════════════════════════════════════════════════════════════════
        //  Varuna Basin Rivers — Varanasi, Prayagraj, Pratapgarh, Jaunpur, Bhadohi
        //  Only seeded on fresh install (empty rivers table)
        // ════════════════════════════════════════════════════════════════════════
        if (!await context.Rivers.AnyAsync())
        {
            var rivers = new List<River>
            {
                new() {
                    RiverName  = "Varuna",
                    State      = "Uttar Pradesh",
                    District   = "Varanasi",
                    Latitude   = 25.3510,
                    Longitude  = 82.9850,
                    LengthKm   = 265,
                    Description = "Primary river of Varuna Basin — originates near Prayagraj, flows through 5 districts of eastern UP, joins Ganga at Varanasi."
                },
                new() {
                    RiverName  = "Morwa",
                    State      = "Uttar Pradesh",
                    District   = "Jaunpur",
                    Latitude   = 25.7320,
                    Longitude  = 82.6500,
                    LengthKm   = 98,
                    Description = "Left-bank tributary of Varuna — flows through Jaunpur and Bhadohi districts before joining the main Varuna channel."
                },
                new() {
                    RiverName  = "Basui",
                    State      = "Uttar Pradesh",
                    District   = "Pratapgarh",
                    Latitude   = 25.8996,
                    Longitude  = 81.9002,
                    LengthKm   = 72,
                    Description = "Tributary of Varuna originating in Pratapgarh — flows through Pratapgarh and Prayagraj before joining the main Varuna channel."
                },
            };
            await context.Rivers.AddRangeAsync(rivers);
            await context.SaveChangesAsync();

            // ── CPCB monitoring stations — 7 stations across all 5 districts ────
            var sensors = new List<Sensor>
            {
                // Varuna River — upstream to confluence
                new() { RiverId = rivers[0].Id, SensorName = "CPCB-VARU-PYG-S01", SensorType = "Multi-Parameter (pH, DO, TDS, Turbidity, Temp, BOD, Nitrate)", Status = SensorStatus.Active, InstalledDate = DateTime.UtcNow, Latitude = 25.4344, Longitude = 81.8467, Location = "CPCB Station — Varuna @ Prayagraj (upstream source)" },
                new() { RiverId = rivers[0].Id, SensorName = "CPCB-VARU-JNP-S02", SensorType = "Multi-Parameter (pH, DO, TDS, Turbidity, Temp, BOD, Nitrate)", Status = SensorStatus.Active, InstalledDate = DateTime.UtcNow, Latitude = 25.7494, Longitude = 82.6837, Location = "CPCB Station — Varuna @ Jaunpur (mid-stretch)" },
                new() { RiverId = rivers[0].Id, SensorName = "CPCB-VARU-VNS-S03", SensorType = "Multi-Parameter (pH, DO, TDS, Turbidity, Temp, BOD, Nitrate)", Status = SensorStatus.Active, InstalledDate = DateTime.UtcNow, Latitude = 25.3510, Longitude = 82.9850, Location = "CPCB Station — Varuna @ Varanasi (Ganga confluence)" },
                // Morwa River — Bhadohi & Jaunpur
                new() { RiverId = rivers[1].Id, SensorName = "CPCB-MORW-BHD-S01", SensorType = "Multi-Parameter (pH, DO, TDS, Turbidity, Temp, BOD, Nitrate)", Status = SensorStatus.Active, InstalledDate = DateTime.UtcNow, Latitude = 25.3985, Longitude = 82.5699, Location = "CPCB Station — Morwa @ Bhadohi" },
                new() { RiverId = rivers[1].Id, SensorName = "CPCB-MORW-JNP-S02", SensorType = "Multi-Parameter (pH, DO, TDS, Turbidity, Temp, BOD, Nitrate)", Status = SensorStatus.Active, InstalledDate = DateTime.UtcNow, Latitude = 25.7320, Longitude = 82.6500, Location = "CPCB Station — Morwa @ Jaunpur" },
                // Basui River — Pratapgarh & Prayagraj
                new() { RiverId = rivers[2].Id, SensorName = "CPCB-BASU-PTP-S01", SensorType = "Multi-Parameter (pH, DO, TDS, Turbidity, Temp, BOD, Nitrate)", Status = SensorStatus.Active, InstalledDate = DateTime.UtcNow, Latitude = 25.8996, Longitude = 81.9002, Location = "CPCB Station — Basui @ Pratapgarh" },
                new() { RiverId = rivers[2].Id, SensorName = "CPCB-BASU-PYG-S02", SensorType = "Multi-Parameter (pH, DO, TDS, Turbidity, Temp, BOD, Nitrate)", Status = SensorStatus.Active, InstalledDate = DateTime.UtcNow, Latitude = 25.4700, Longitude = 81.9200, Location = "CPCB Station — Basui @ Prayagraj" },
            };
            await context.Sensors.AddRangeAsync(sensors);
            await context.SaveChangesAsync();
        }
    }
}
