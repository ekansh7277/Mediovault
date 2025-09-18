import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Shield, Users, Database } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-secondary/5">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <Heart className="h-12 w-12 text-primary mr-3" />
            <h1 className="text-4xl font-bold text-foreground">MediVault</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Centralized Patient Database System - Secure, comprehensive healthcare management solution
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card className="text-center hover:shadow-lg transition-shadow">
            <CardHeader>
              <Users className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle>Patient Management</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Comprehensive patient records with search, edit, and management capabilities
              </p>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-lg transition-shadow">
            <CardHeader>
              <Database className="h-12 w-12 text-secondary mx-auto mb-4" />
              <CardTitle>Medical Records</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Complete medical history tracking, prescriptions, and treatment records
              </p>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-lg transition-shadow">
            <CardHeader>
              <Shield className="h-12 w-12 text-accent mx-auto mb-4" />
              <CardTitle>Role-Based Access</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Secure authentication with admin and doctor role management
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Login Section */}
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader className="text-center">
              <CardTitle>Access MediVault</CardTitle>
              <p className="text-muted-foreground">
                Sign in to access the patient database system
              </p>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={handleLogin} 
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                data-testid="button-login"
              >
                Sign In
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center mt-16 text-muted-foreground">
          <p>&copy; 2024 MediVault. Secure Healthcare Management System.</p>
        </div>
      </div>
    </div>
  );
}
