import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { Search, Bell, Menu, UserCircle } from "lucide-react";

interface HeaderProps {
  title: string;
}

export default function Header({ title }: HeaderProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const { user } = useAuth();

  return (
    <header className="bg-card border-b border-border h-16 flex items-center justify-between px-6">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="sm" className="md:hidden" data-testid="button-mobile-menu">
          <Menu className="text-lg" />
        </Button>
        <div>
          <h2 className="text-2xl font-semibold text-foreground" data-testid={`text-page-title`}>
            {title}
          </h2>
          <p className="text-sm text-muted-foreground">
            Welcome back, {user ? `${user.firstName || 'Dr.'} ${user.lastName || 'User'}` : 'Doctor'}
          </p>
        </div>
      </div>
      
      <div className="flex items-center space-x-4">
        <div className="relative hidden sm:block">
          <Input 
            type="text" 
            placeholder="Search patients..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 w-64 bg-muted border-input focus:ring-ring"
            data-testid="input-global-search"
          />
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        </div>
        
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" className="relative" data-testid="button-notifications">
            <Bell className="text-lg" />
            <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs rounded-full px-1.5 py-0.5">
              0
            </span>
          </Button>
          
          <div className="flex items-center space-x-3 ml-4">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              {user?.profileImageUrl ? (
                <img 
                  src={user.profileImageUrl} 
                  alt="Profile"
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <UserCircle className="text-primary-foreground text-sm" />
              )}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-medium" data-testid="text-user-name">
                {user ? `${user.firstName || 'Dr.'} ${user.lastName || 'User'}` : 'Doctor'}
              </p>
              <p className="text-xs text-muted-foreground" data-testid="text-user-role">
                {user?.role || 'Doctor'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
