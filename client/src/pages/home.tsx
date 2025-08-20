import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare, Shield, User, Settings } from "lucide-react";

export default function Home() {
  const [, navigate] = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    // Auto-redirect to chat for regular users
    if (user && !user.isAdmin) {
      navigate("/chat");
    }
  }, [navigate, user]);

  // Show admin home page for admin users
  if (user?.isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto py-12 px-4">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">
              Welcome, {user.firstName}
            </h1>
            <p className="text-xl text-muted-foreground">
              Admin Dashboard - Manage SeamLess Chat
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="text-center">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 text-primary" />
                <CardTitle>Start Chatting</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Chat with AI models using our multi-LLM platform
                </p>
                <Button asChild className="w-full" data-testid="button-start-chat">
                  <Link href="/chat">Start Chat</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="text-center">
                <Shield className="w-8 h-8 mx-auto mb-2 text-primary" />
                <CardTitle>Admin Panel</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Monitor users, manage AI providers, and view chat details
                </p>
                <Button asChild className="w-full" data-testid="button-admin-panel">
                  <Link href="/admin-panel">Open Admin Panel</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="text-center">
                <User className="w-8 h-8 mx-auto mb-2 text-primary" />
                <CardTitle>Profile</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  View and update your profile information
                </p>
                <Button asChild variant="outline" className="w-full" data-testid="button-profile">
                  <Link href="/profile">View Profile</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="text-center">
                <Settings className="w-8 h-8 mx-auto mb-2 text-primary" />
                <CardTitle>Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Configure your chat preferences and settings
                </p>
                <Button asChild variant="outline" className="w-full" data-testid="button-settings">
                  <Link href="/settings">Open Settings</Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mt-8">
            <p className="text-sm text-muted-foreground">
              Admin access: Navigate to <strong>/admin-panel</strong> for full administrative controls
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Regular users get redirected automatically
  return null;
}
