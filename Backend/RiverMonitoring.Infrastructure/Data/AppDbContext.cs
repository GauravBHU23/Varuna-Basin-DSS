using Microsoft.EntityFrameworkCore;
using RiverMonitoring.Domain.Entities;

namespace RiverMonitoring.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<River> Rivers => Set<River>();
    public DbSet<Sensor> Sensors => Set<Sensor>();
    public DbSet<WaterQuality> WaterQualityRecords => Set<WaterQuality>();
    public DbSet<Alert> Alerts => Set<Alert>();
    public DbSet<Report> Reports => Set<Report>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.Email).IsUnique();
            e.Property(x => x.Email).IsRequired().HasMaxLength(255);
            e.Property(x => x.Name).IsRequired().HasMaxLength(100);
        });

        modelBuilder.Entity<River>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.RiverName).IsRequired().HasMaxLength(100);
            e.Property(x => x.State).IsRequired().HasMaxLength(100);
            e.Property(x => x.District).IsRequired().HasMaxLength(100);
        });

        modelBuilder.Entity<Sensor>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasOne(x => x.River)
             .WithMany(r => r.Sensors)
             .HasForeignKey(x => x.RiverId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<WaterQuality>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasOne(x => x.River)
             .WithMany(r => r.WaterQualityRecords)
             .HasForeignKey(x => x.RiverId)
             .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Sensor)
             .WithMany(s => s.WaterQualityRecords)
             .HasForeignKey(x => x.SensorId)
             .OnDelete(DeleteBehavior.Restrict);
            e.HasIndex(x => x.RecordedTime);
            e.HasIndex(x => x.RiverId);
        });

        modelBuilder.Entity<Alert>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasOne(x => x.River)
             .WithMany(r => r.Alerts)
             .HasForeignKey(x => x.RiverId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Report>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasOne(x => x.River)
             .WithMany(r => r.Reports)
             .HasForeignKey(x => x.RiverId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<AuditLog>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.UserEmail).HasMaxLength(255);
            e.Property(x => x.UserRole).HasMaxLength(50);
            e.Property(x => x.Action).HasMaxLength(50);
            e.Property(x => x.EntityType).HasMaxLength(50);
            e.Property(x => x.Status).HasMaxLength(20);
            e.Property(x => x.IpAddress).HasMaxLength(45);
            e.HasIndex(x => x.Timestamp);
            e.HasIndex(x => x.UserEmail);
            e.HasIndex(x => x.Action);
        });
    }
}
