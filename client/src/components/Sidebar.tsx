import { Link, useLocation } from "wouter";
import { Heart, BarChart3, Users, Pill, FileText, Calendar, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navigationItems = [
  {
    name: "Dashboard",
    href: "/",
    icon: BarChart3,
  },
  {
    name: "Patients",
    href: "/patients", 
    icon: Users,
  },
  {
    name: "Prescriptions",
    href: "/prescriptions",
    icon: Pill,
  },
  {
    name: "Medical History",
    href: "/medical-history",
    icon: FileText,
  },
  {
    name: "Reports", 
    href: "/reports",
    icon: Calendar,
  },
];

export default function Sidebar() {
  const [location] = useLocation();

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <div className="hidden md:flex md:flex-col md:w-64 bg-card border-r border-border">
      {/* Logo */}
      <div className="flex items-center justify-center h-16 bg-primary px-4">
        <div className="flex items-center space-x-3">
          <Heart className="text-primary-foreground text-2xl" />
          <h1 className="text-xl font-bold text-primary-foreground">MediVault</h1>
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.href;
          
          return (
            <Link key={item.name} href={item.href}>
              <Button 
                variant="ghost"
                className={cn(
                  "w-full justify-start space-x-3 px-4 py-3 transition-all duration-200",
                  isActive 
                    ? "sidebar-active" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
                data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.name}</span>
              </Button>
            </Link>
          );
        })}
        
        <div className="border-t border-border pt-4 mt-8 space-y-2">
          <Button 
            variant="ghost" 
            className="w-full justify-start space-x-3 px-4 py-3 text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-200"
            data-testid="nav-settings"
          >
            <Settings className="w-5 h-5" />
            <span className="font-medium">Settings</span>
          </Button>
          
          <Button 
            variant="ghost"
            onClick={handleLogout}
            className="w-full justify-start space-x-3 px-4 py-3 text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-200"
            data-testid="button-logout"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </Button>
        </div>
      </nav>
    </div>
  );
}
