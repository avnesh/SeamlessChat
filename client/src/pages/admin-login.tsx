import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, MessageSquare } from "lucide-react";

export default function AdminLogin() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      if (user.isAdmin) {
        // Redirect admin to admin panel
        window.location.href = "/admin-panel";
      } else {
        // Show error for non-admin users
        toast({
          title: "Access Denied",
          description: "Admin privileges required to access this area.",
          variant: "destructive",
        });
        // Redirect to regular app
        setTimeout(() => {
          window.location.href = "/";
        }, 2000);
      }
    }
  }, [isAuthenticated, isLoading, user, toast]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Checking admin credentials...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated && user && !user.isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardHeader className="text-center">
            <Shield className="w-12 h-12 mx-auto mb-4 text-red-500" />
            <CardTitle className="text-red-600">Access Denied</CardTitle>
            <CardDescription>
              You don't have admin privileges to access this area.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-center text-sm text-muted-foreground mb-4">
              Redirecting you to the main application...
            </p>
            <Button 
              className="w-full" 
              onClick={() => window.location.href = "/"}
              data-testid="button-back-to-app"
            >
              Go to Main App
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-12 flex items-center justify-center min-h-screen">
        <Card className="max-w-lg w-full">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-6">
              <MessageSquare className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold">SeamLess Chat</h1>
            </div>
            <Shield className="w-16 h-16 mx-auto mb-4 text-primary" />
            <CardTitle className="text-2xl">Admin Access</CardTitle>
            <CardDescription>
              Sign in with your admin credentials to access the administrative panel
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-amber-600" />
                <span className="text-sm font-medium text-amber-800 dark:text-amber-200">
                  Admin Login Required
                </span>
              </div>
              <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                Only users with administrator privileges can access this area.
              </p>
            </div>
            
            <div className="space-y-4">
              <Button 
                size="lg" 
                className="w-full"
                onClick={() => window.location.href = "/api/login"}
                data-testid="button-admin-login"
              >
                <Shield className="w-4 h-4 mr-2" />
                Sign In as Admin
              </Button>
              
              <Button 
                size="lg" 
                variant="outline" 
                className="w-full"
                onClick={() => window.location.href = "/"}
                data-testid="button-back-to-main"
              >
                Back to Main Site
              </Button>
            </div>

            <div className="text-center">
              <p className="text-xs text-muted-foreground">
                After signing in, you'll be redirected to the admin panel if you have the required permissions.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}