import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, MessageSquare, TrendingUp, AlertTriangle } from "lucide-react";

export default function AdminDashboard() {
  const { data: providers } = useQuery({
    queryKey: ["/api/providers"],
  });

  const { data: users } = useQuery({
    queryKey: ["/api/admin/users"],
    retry: false,
  });

  // Mock stats - in a real app these would come from API
  const stats = {
    totalUsers: users?.length || 0,
    activeChats: 89,
    apiRequests: 15200,
    failovers: 3,
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Total Users</p>
                <p className="text-2xl font-bold" data-testid="stat-total-users">
                  {stats.totalUsers}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Active Chats</p>
                <p className="text-2xl font-bold" data-testid="stat-active-chats">
                  {stats.activeChats}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                <MessageSquare className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">API Requests</p>
                <p className="text-2xl font-bold" data-testid="stat-api-requests">
                  {stats.apiRequests.toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Failovers Today</p>
                <p className="text-2xl font-bold" data-testid="stat-failovers">
                  {stats.failovers}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Provider Status */}
      <Card>
        <CardHeader>
          <CardTitle>AI Provider Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {providers?.map((provider: any) => (
              <div
                key={provider.id}
                className={`flex items-center justify-between p-4 rounded-lg ${
                  provider.status === 'active' 
                    ? 'bg-green-50 dark:bg-green-900' 
                    : 'bg-red-50 dark:bg-red-900'
                }`}
                data-testid={`provider-status-${provider.name.toLowerCase()}`}
              >
                <div className="flex items-center">
                  <div className={`w-3 h-3 rounded-full mr-3 ${
                    provider.status === 'active' ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                  <div>
                    <p className="font-medium">{provider.name}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Priority: {provider.priority} | Status: {provider.status}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">
                    {provider.status === 'active' ? '99.5% Uptime' : 'Offline'}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {provider.usageStats?.totalRequests || 0} requests today
                  </p>
                </div>
              </div>
            )) || (
              <div className="text-center py-8 text-slate-500">
                Loading provider status...
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
