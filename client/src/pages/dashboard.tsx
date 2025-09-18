import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Pill, Calendar, AlertTriangle, Eye, Edit } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to home if not authenticated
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

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    retry: false,
  });

  const { data: recentPatients, isLoading: patientsLoading } = useQuery({
    queryKey: ["/api/patients"],
    retry: false,
  });

  if (isLoading || !isAuthenticated) {
    return <div>Loading...</div>;
  }

  const recentPatientsSlice = recentPatients?.slice(0, 4) || [];

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="Dashboard" />
        
        <main className="flex-1 overflow-auto p-6 bg-muted/30">
          <div className="max-w-7xl mx-auto">
            
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-card rounded-xl border border-border p-6 shadow-sm hover:shadow-md transition-shadow fade-in">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Total Patients</p>
                    <p className="text-3xl font-bold text-foreground mt-2" data-testid="stat-total-patients">
                      {statsLoading ? "..." : stats?.totalPatients || 0}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Users className="text-primary text-xl" />
                  </div>
                </div>
              </div>

              <div className="bg-card rounded-xl border border-border p-6 shadow-sm hover:shadow-md transition-shadow fade-in">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Active Prescriptions</p>
                    <p className="text-3xl font-bold text-foreground mt-2" data-testid="stat-active-prescriptions">
                      {statsLoading ? "..." : stats?.activePrescriptions || 0}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                    <Pill className="text-secondary text-xl" />
                  </div>
                </div>
              </div>

              <div className="bg-card rounded-xl border border-border p-6 shadow-sm hover:shadow-md transition-shadow fade-in">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Appointments Today</p>
                    <p className="text-3xl font-bold text-foreground mt-2" data-testid="stat-today-appointments">
                      {statsLoading ? "..." : stats?.todayAppointments || 0}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                    <Calendar className="text-accent text-xl" />
                  </div>
                </div>
              </div>

              <div className="bg-card rounded-xl border border-border p-6 shadow-sm hover:shadow-md transition-shadow fade-in">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Critical Alerts</p>
                    <p className="text-3xl font-bold text-destructive mt-2" data-testid="stat-critical-alerts">
                      {statsLoading ? "..." : stats?.criticalAlerts || 0}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="text-destructive text-xl" />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Recent Patients */}
              <div className="lg:col-span-2">
                <div className="bg-card rounded-xl border border-border shadow-sm">
                  <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-foreground">Recent Patients</h3>
                    <Link href="/patients">
                      <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                        View All
                      </Button>
                    </Link>
                  </div>
                  
                  <div className="p-6">
                    {patientsLoading ? (
                      <div className="space-y-4">
                        {[...Array(4)].map((_, i) => (
                          <div key={i} className="animate-pulse flex items-center space-x-4 p-4 bg-muted/30 rounded-lg">
                            <div className="w-10 h-10 bg-muted rounded-full"></div>
                            <div className="flex-1">
                              <div className="h-4 bg-muted rounded w-32 mb-2"></div>
                              <div className="h-3 bg-muted rounded w-48"></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : recentPatientsSlice.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No patients found</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {recentPatientsSlice.map((patient) => (
                          <div 
                            key={patient.id} 
                            className="flex items-center justify-between p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors table-row"
                            data-testid={`patient-row-${patient.id}`}
                          >
                            <div className="flex items-center space-x-4">
                              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-medium">
                                {patient.firstName.charAt(0)}{patient.lastName.charAt(0)}
                              </div>
                              <div>
                                <p className="font-medium text-foreground" data-testid={`text-patient-name-${patient.id}`}>
                                  {patient.firstName} {patient.lastName}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  ID: <span data-testid={`text-patient-id-${patient.id}`}>{patient.patientId}</span> • Age: <span data-testid={`text-patient-age-${patient.id}`}>{patient.age}</span>
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-3">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                patient.status === 'Active' ? 'bg-accent/10 text-accent' :
                                patient.status === 'Critical' ? 'bg-destructive/10 text-destructive' :
                                'bg-muted text-muted-foreground'
                              }`}>
                                {patient.status}
                              </span>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-muted-foreground hover:text-primary"
                                data-testid={`button-view-patient-${patient.id}`}
                                title="View Details"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-muted-foreground hover:text-secondary"
                                data-testid={`button-edit-patient-${patient.id}`}
                                title="Edit"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Actions & Alerts */}
              <div className="space-y-6">
                {/* Quick Actions */}
                <div className="bg-card rounded-xl border border-border shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
                  <div className="space-y-3">
                    <Link href="/patients">
                      <Button className="w-full justify-between bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-add-patient">
                        <span className="flex items-center space-x-3">
                          <Users className="h-4 w-4" />
                          <span>Add New Patient</span>
                        </span>
                      </Button>
                    </Link>
                    
                    <Link href="/prescriptions">
                      <Button className="w-full justify-between bg-secondary text-secondary-foreground hover:bg-secondary/90" data-testid="button-create-prescription">
                        <span className="flex items-center space-x-3">
                          <Pill className="h-4 w-4" />
                          <span>Create Pill</span>
                        </span>
                      </Button>
                    </Link>
                    
                    <Button 
                      variant="outline" 
                      className="w-full justify-between"
                      data-testid="button-generate-report"
                    >
                      <span className="flex items-center space-x-3">
                        <Users className="h-4 w-4" />
                        <span>Generate Report</span>
                      </span>
                    </Button>
                    
                    <Link href="/medical-history">
                      <Button 
                        variant="outline" 
                        className="w-full justify-between"
                        data-testid="button-view-history"
                      >
                        <span className="flex items-center space-x-3">
                          <Calendar className="h-4 w-4" />
                          <span>Medical History</span>
                        </span>
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Critical Alerts */}
                <div className="bg-card rounded-xl border border-border shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
                    <AlertTriangle className="text-destructive mr-2 h-5 w-5" />
                    Critical Alerts
                  </h3>
                  
                  <div className="text-center py-8 text-muted-foreground">
                    <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No critical alerts</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
