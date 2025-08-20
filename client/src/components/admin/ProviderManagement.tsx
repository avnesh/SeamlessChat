import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Settings, Zap, AlertCircle, CheckCircle, Edit, Key } from "lucide-react";
import type { Provider } from "@shared/schema";

export default function ProviderManagement() {
  const [editingProvider, setEditingProvider] = useState<Provider | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    priority: 0,
    status: 'active',
    apiKeyEncrypted: '',
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: providers, isLoading } = useQuery({
    queryKey: ["/api/providers"],
    retry: false,
  });

  const updateProviderMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await apiRequest("PATCH", `/api/admin/providers/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/providers"] });
      setIsDialogOpen(false);
      setEditingProvider(null);
      toast({
        title: "Success",
        description: "Provider updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update provider",
        variant: "destructive",
      });
    },
  });

  const handleEditProvider = (provider: Provider) => {
    setEditingProvider(provider);
    setFormData({
      priority: provider.priority || 0,
      status: provider.status || 'active',
      apiKeyEncrypted: '', // Don't pre-fill API key for security
    });
    setIsDialogOpen(true);
  };

  const handleSaveProvider = () => {
    if (!editingProvider) return;

    const updateData = {
      ...formData,
      // Only include API key if it's provided
      ...(formData.apiKeyEncrypted ? { apiKeyEncrypted: formData.apiKeyEncrypted } : {}),
    };

    updateProviderMutation.mutate({
      id: editingProvider.id,
      data: updateData,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <Badge className="bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300">
            <CheckCircle className="h-3 w-3 mr-1" />
            Active
          </Badge>
        );
      case 'error':
        return (
          <Badge className="bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300">
            <AlertCircle className="h-3 w-3 mr-1" />
            Error
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            {status}
          </Badge>
        );
    }
  };

  const getProviderIcon = (type: string) => {
    switch (type) {
      case 'groq':
        return '⚡';
      case 'openai':
        return '🤖';
      case 'anthropic':
        return '🧠';
      default:
        return '🔧';
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Provider Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-20 bg-slate-200 dark:bg-slate-700 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Zap className="h-5 w-5" />
          <span>Provider Management</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Provider Priority Info */}
        <div className="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg">
          <h4 className="font-medium mb-2">Failover Priority Order</h4>
          <p className="text-sm text-blue-700 dark:text-blue-300">
            Lower numbers have higher priority. When a provider fails, the system automatically 
            switches to the next available provider in priority order.
          </p>
        </div>

        {/* Providers List */}
        <div className="space-y-4">
          {providers?.length > 0 ? (
            providers
              .sort((a: Provider, b: Provider) => (a.priority || 0) - (b.priority || 0))
              .map((provider: Provider) => (
                <div
                  key={provider.id}
                  className="flex items-center justify-between p-6 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  data-testid={`provider-item-${provider.name.toLowerCase()}`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-2xl">
                      {getProviderIcon(provider.type)}
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-medium" data-testid={`provider-name-${provider.name.toLowerCase()}`}>
                          {provider.name}
                        </h3>
                        {getStatusBadge(provider.status || 'inactive')}
                        <Badge variant="outline">
                          Priority: {provider.priority || 0}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm text-slate-600 dark:text-slate-400">
                        <span>Type: {provider.type}</span>
                        <span>
                          Requests: {(provider.usageStats as any)?.totalRequests || 0}
                        </span>
                        {(provider.usageStats as any)?.lastUsed && (
                          <span>
                            Last used: {new Date((provider.usageStats as any).lastUsed).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditProvider(provider)}
                      data-testid={`button-edit-${provider.name.toLowerCase()}`}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                  </div>
                </div>
              ))
          ) : (
            <div className="text-center py-8 text-slate-500">
              No providers configured.
            </div>
          )}
        </div>

        {/* Edit Provider Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>
                Edit Provider: {editingProvider?.name}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Input
                  id="priority"
                  type="number"
                  min="0"
                  max="10"
                  value={formData.priority}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    priority: parseInt(e.target.value) || 0 
                  }))}
                  data-testid="input-priority"
                />
                <p className="text-xs text-slate-500">Lower numbers have higher priority</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
                >
                  <SelectTrigger data-testid="select-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="error">Error</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="apiKey">API Key</Label>
                <Input
                  id="apiKey"
                  type="password"
                  placeholder="Enter new API key (leave empty to keep current)"
                  value={formData.apiKeyEncrypted}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    apiKeyEncrypted: e.target.value 
                  }))}
                  data-testid="input-api-key"
                />
                <p className="text-xs text-slate-500">
                  Leave empty to keep the current API key unchanged
                </p>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  disabled={updateProviderMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSaveProvider}
                  disabled={updateProviderMutation.isPending}
                  className="bg-[#10A37F] hover:bg-[#19C37D] text-white"
                  data-testid="button-save-provider"
                >
                  {updateProviderMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
