import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/layout/Layout";
import { User, Mail, Calendar, Shield } from "lucide-react";

export default function Profile() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();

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
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 animate-pulse">
          <div className="container mx-auto px-4 py-8">
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-48"></div>
              <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded"></div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  const userInitials = (user.firstName?.[0] || '') + (user.lastName?.[0] || '');
  const displayName = [user.firstName, user.lastName].filter(Boolean).join(' ') || 'User';

  return (
    <Layout>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-bold">Profile</h1>
              <Button variant="outline" onClick={() => window.location.href = "/chat"}>
                Back to Chat
              </Button>
            </div>

            {/* Profile Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="h-5 w-5" />
                  <span>Personal Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center space-x-6">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={user.profileImageUrl || undefined} alt={displayName} />
                    <AvatarFallback className="text-lg font-semibold bg-[#10A37F] text-white">
                      {userInitials || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="space-y-1">
                    <h2 className="text-2xl font-semibold" data-testid="text-username">
                      {displayName}
                    </h2>
                    <p className="text-slate-600 dark:text-slate-400" data-testid="text-email">
                      {user.email || 'No email'}
                    </p>
                    {user.isAdmin && (
                      <div className="flex items-center space-x-1 text-[#10A37F]">
                        <Shield className="h-4 w-4" />
                        <span className="text-sm font-medium">Administrator</span>
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        value={user.firstName || ''}
                        readOnly
                        className="bg-slate-100 dark:bg-slate-800"
                        data-testid="input-first-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={user.lastName || ''}
                        readOnly
                        className="bg-slate-100 dark:bg-slate-800"
                        data-testid="input-last-name"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={user.email || ''}
                        readOnly
                        className="bg-slate-100 dark:bg-slate-800"
                        data-testid="input-email"
                      />
                    </div>
                    <div>
                      <Label>Member Since</Label>
                      <div className="flex items-center space-x-2 p-3 bg-slate-100 dark:bg-slate-800 rounded-md">
                        <Calendar className="h-4 w-4" />
                        <span className="text-sm">
                          {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Account Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Account Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  variant="outline"
                  onClick={() => window.location.href = "/settings"}
                  className="w-full sm:w-auto"
                  data-testid="button-settings"
                >
                  <User className="h-4 w-4 mr-2" />
                  Account Settings
                </Button>
                
                {user.isAdmin && (
                  <Button
                    variant="outline"
                    onClick={() => window.location.href = "/admin"}
                    className="w-full sm:w-auto"
                    data-testid="button-admin"
                  >
                    <Shield className="h-4 w-4 mr-2" />
                    Admin Panel
                  </Button>
                )}
                
                <Button
                  variant="outline"
                  onClick={() => window.location.href = "/api/logout"}
                  className="w-full sm:w-auto text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                  data-testid="button-logout"
                >
                  <Mail className="h-4 w-4 mr-2" />
                  Sign Out
                </Button>
              </CardContent>
            </Card>

            {/* Usage Stats Card */}
            <Card>
              <CardHeader>
                <CardTitle>Usage Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="text-2xl font-bold text-[#10A37F] mb-1">-</div>
                    <div className="text-sm text-slate-600 dark:text-slate-400">Total Chats</div>
                  </div>
                  <div className="text-center p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="text-2xl font-bold text-[#10A37F] mb-1">-</div>
                    <div className="text-sm text-slate-600 dark:text-slate-400">Messages Sent</div>
                  </div>
                  <div className="text-center p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="text-2xl font-bold text-[#10A37F] mb-1">-</div>
                    <div className="text-sm text-slate-600 dark:text-slate-400">Providers Used</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
