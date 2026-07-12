using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using RiverMonitoring.Application.DTOs;

namespace RiverMonitoring.API.Hubs;

[Authorize]
public class MonitoringHub : Hub
{
    public async Task JoinRiverGroup(string riverId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"river-{riverId}");
    }

    public async Task LeaveRiverGroup(string riverId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"river-{riverId}");
    }

    public static async Task BroadcastReading(IHubContext<MonitoringHub> hub, WaterQualityDto reading)
    {
        await hub.Clients.Group($"river-{reading.RiverId}").SendAsync("NewReading", reading);
        await hub.Clients.All.SendAsync("DashboardUpdate", reading);
    }

    public static async Task BroadcastAlert(IHubContext<MonitoringHub> hub, AlertDto alert)
    {
        await hub.Clients.All.SendAsync("NewAlert", alert);
    }

    public override async Task OnConnectedAsync()
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, "all-users");
        await base.OnConnectedAsync();
    }
}
