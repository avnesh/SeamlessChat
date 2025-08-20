import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Users, MessageSquare, Server, Plus } from "lucide-react";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isAdmin: boolean;
  createdAt: string;
}

interface Provider {
  id: string;
  name: string;
  type: string;
  status: string;
  priority: number;
  usageStats: any;
}

interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export default function AdminPanel() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [newProvider, setNewProvider] = useState({
    name: "",
    type: "openai",
    apiKey: "",
    priority: 1
  });
  const queryClient = useQueryClient();

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
    
    if (!isLoading && user && !user.isAdmin) {
      toast({
        title: "Access Denied",
        description: "Admin access required",
        variant: "destructive",
      });
      window.location.href = "/";
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  // Fetch users
  const { data: users = [], isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
    enabled: !!user?.isAdmin,
    retry: false,
  });

  // Fetch providers
  const { data: providers = [], isLoading: providersLoading } = useQuery<Provider[]>({
    queryKey: ["/api/providers"],
    enabled: !!user?.isAdmin,
    retry: false,
  });

  // Fetch user conversations
  const { data: userConversations = [], isLoading: conversationsLoading } = useQuery<Conversation[]>({
    queryKey: ["/api/admin/user-chats", selectedUserId],
    enabled: !!selectedUserId && !!user?.isAdmin,
    retry: false,
  });

  // Update user admin status
  const updateUserAdminMutation = useMutation({
    mutationFn: async ({ userId, isAdmin }: { userId: string; isAdmin: boolean }) => {
      const response = await fetch(`/api/admin/users/${userId}/admin`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAdmin }),
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`${response.status}: ${errorText}`);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "User updated successfully" });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({ title: "Failed to update user", variant: "destructive" });
    },
  });

  // Create new provider
  const createProviderMutation = useMutation({
    mutationFn: async (providerData: any) => {
      const response = await fetch("/api/admin/providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(providerData),
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`${response.status}: ${errorText}`);
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/providers"] });
      setNewProvider({ name: "", type: "openai", apiKey: "", priority: 1 });
      toast({ title: "Provider created successfully" });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({ title: "Failed to create provider", variant: "destructive" });
    },
  });

  const handleCreateProvider = () => {
    if (!newProvider.name || !newProvider.apiKey) {
      toast({ title: "Please fill in all fields", variant: "destructive" });
      return;
    }

    createProviderMutation.mutate({
      name: newProvider.name,
      type: newProvider.type,
      apiKeyEncrypted: newProvider.apiKey, // In production, this should be encrypted
      priority: newProvider.priority,
      status: "active",
      usageStats: {},
    });
  };

  if (isLoading || !user?.isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading admin panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Admin Panel</h1>
        <p className="text-muted-foreground">Manage users, monitor chat activity, and configure AI providers</p>
      </div>

      <Tabs defaultValue="users" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Monitor Users
          </TabsTrigger>
          <TabsTrigger value="chats" className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            User Chat Details
          </TabsTrigger>
          <TabsTrigger value="providers" className="flex items-center gap-2">
            <Server className="w-4 h-4" />
            Add New LLM Model
          </TabsTrigger>
        </TabsList>

        {/* Users Management */}
        <TabsContent value="users" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p>Loading users...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {users.map((user: User) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                      data-testid={`user-card-${user.id}`}
                    >
                      <div>
                        <div className="font-medium" data-testid={`user-name-${user.id}`}>
                          {user.firstName} {user.lastName}
                        </div>
                        <div className="text-sm text-muted-foreground" data-testid={`user-email-${user.id}`}>
                          {user.email}
                        </div>
                        <div className="text-xs text-muted-foreground" data-testid={`user-date-${user.id}`}>
                          Joined: {new Date(user.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={user.isAdmin ? "default" : "secondary"} data-testid={`user-role-${user.id}`}>
                          {user.isAdmin ? "Admin" : "User"}
                        </Badge>
                        <Button
                          size="sm"
                          variant={user.isAdmin ? "destructive" : "default"}
                          onClick={() =>
                            updateUserAdminMutation.mutate({
                              userId: user.id,
                              isAdmin: !user.isAdmin,
                            })
                          }
                          disabled={updateUserAdminMutation.isPending}
                          data-testid={`button-toggle-admin-${user.id}`}
                        >
                          {user.isAdmin ? "Remove Admin" : "Make Admin"}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Chat Details */}
        <TabsContent value="chats" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>User Chat Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="user-select">Select User</Label>
                <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                  <SelectTrigger data-testid="select-user-for-chats">
                    <SelectValue placeholder="Choose a user to view their chats" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user: User) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.firstName} {user.lastName} ({user.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedUserId && (
                <div data-testid="user-conversations-section">
                  {conversationsLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                      <p>Loading conversations...</p>
                    </div>
                  ) : userConversations.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8" data-testid="no-conversations">
                      No conversations found for this user.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {userConversations.map((conversation: Conversation) => (
                        <div
                          key={conversation.id}
                          className="p-4 border rounded-lg"
                          data-testid={`conversation-${conversation.id}`}
                        >
                          <div className="font-medium" data-testid={`conversation-title-${conversation.id}`}>
                            {conversation.title || "New Chat"}
                          </div>
                          <div className="text-sm text-muted-foreground" data-testid={`conversation-dates-${conversation.id}`}>
                            Created: {new Date(conversation.createdAt).toLocaleString()}
                            {conversation.updatedAt !== conversation.createdAt && (
                              <span> • Updated: {new Date(conversation.updatedAt).toLocaleString()}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Provider Management */}
        <TabsContent value="providers" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Add New LLM Model</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="provider-name">Provider Name</Label>
                  <Input
                    id="provider-name"
                    placeholder="e.g., Custom GPT"
                    value={newProvider.name}
                    onChange={(e) => setNewProvider({ ...newProvider, name: e.target.value })}
                    data-testid="input-provider-name"
                  />
                </div>
                <div>
                  <Label htmlFor="provider-type">Provider Type</Label>
                  <Select
                    value={newProvider.type}
                    onValueChange={(value) => setNewProvider({ ...newProvider, type: value })}
                  >
                    <SelectTrigger data-testid="select-provider-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="openai">OpenAI</SelectItem>
                      <SelectItem value="anthropic">Anthropic</SelectItem>
                      <SelectItem value="groq">Groq</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="api-key">API Key</Label>
                <Input
                  id="api-key"
                  type="password"
                  placeholder="Enter API key"
                  value={newProvider.apiKey}
                  onChange={(e) => setNewProvider({ ...newProvider, apiKey: e.target.value })}
                  data-testid="input-api-key"
                />
              </div>
              <div>
                <Label htmlFor="priority">Priority (1 = highest)</Label>
                <Input
                  id="priority"
                  type="number"
                  min="1"
                  value={newProvider.priority}
                  onChange={(e) => setNewProvider({ ...newProvider, priority: parseInt(e.target.value) || 1 })}
                  data-testid="input-priority"
                />
              </div>
              <Button
                onClick={handleCreateProvider}
                disabled={createProviderMutation.isPending}
                className="w-full"
                data-testid="button-create-provider"
              >
                <Plus className="w-4 h-4 mr-2" />
                {createProviderMutation.isPending ? "Creating..." : "Add Provider"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Current Providers</CardTitle>
            </CardHeader>
            <CardContent>
              {providersLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p>Loading providers...</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {providers.map((provider: Provider) => (
                    <div
                      key={provider.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                      data-testid={`provider-card-${provider.id}`}
                    >
                      <div>
                        <div className="font-medium" data-testid={`provider-name-${provider.id}`}>
                          {provider.name}
                        </div>
                        <div className="text-sm text-muted-foreground" data-testid={`provider-details-${provider.id}`}>
                          Type: {provider.type} • Priority: {provider.priority}
                        </div>
                      </div>
                      <Badge
                        variant={provider.status === "active" ? "default" : "secondary"}
                        data-testid={`provider-status-${provider.id}`}
                      >
                        {provider.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}