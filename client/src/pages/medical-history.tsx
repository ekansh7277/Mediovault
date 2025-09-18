import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import MedicalHistoryForm from "@/components/MedicalHistoryForm";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, Plus, Edit, Trash2 } from "lucide-react";
import type { MedicalHistory } from "@shared/schema";
import { format } from "date-fns";

export default function MedicalHistoryPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<MedicalHistory | null>(null);
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();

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

  const { data: medicalHistory = [], isLoading: historyLoading } = useQuery({
    queryKey: ["/api/medical-history"],
    retry: false,
  });

  const { data: patients = [] } = useQuery({
    queryKey: ["/api/patients"],
    retry: false,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/medical-history/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/medical-history"] });
      toast({
        title: "Success",
        description: "Medical history entry deleted successfully",
      });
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
      toast({
        title: "Error",
        description: "Failed to delete medical history entry",
        variant: "destructive",
      });
    },
  });

  const handleAddEntry = () => {
    setEditingEntry(null);
    setIsFormOpen(true);
  };

  const handleEditEntry = (entry: MedicalHistory) => {
    setEditingEntry(entry);
    setIsFormOpen(true);
  };

  const handleDeleteEntry = (id: string) => {
    if (window.confirm("Are you sure you want to delete this medical history entry?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingEntry(null);
  };

  const getPatientName = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    return patient ? `${patient.firstName} ${patient.lastName}` : 'Unknown Patient';
  };

  if (isLoading || !isAuthenticated) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="Medical History" />
        
        <main className="flex-1 overflow-auto p-6 bg-muted/30">
          <div className="max-w-7xl mx-auto">
            
            {/* Header Actions */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-foreground">Medical History Records</h2>
              
              <Button 
                onClick={handleAddEntry}
                className="bg-accent text-accent-foreground hover:bg-accent/90"
                data-testid="button-add-history"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add History Entry
              </Button>
            </div>

            {/* Medical History Table */}
            <div className="bg-card rounded-xl border border-border shadow-sm">
              <div className="px-6 py-4 border-b border-border">
                <h3 className="text-lg font-semibold text-foreground">All Medical History</h3>
              </div>
              
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Visit Date</TableHead>
                      <TableHead>Patient</TableHead>
                      <TableHead>Diagnosis</TableHead>
                      <TableHead>Treatment</TableHead>
                      <TableHead>Symptoms</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {historyLoading ? (
                      [...Array(5)].map((_, i) => (
                        <TableRow key={i}>
                          <TableCell><div className="h-4 bg-muted rounded animate-pulse"></div></TableCell>
                          <TableCell><div className="h-4 bg-muted rounded animate-pulse"></div></TableCell>
                          <TableCell><div className="h-4 bg-muted rounded animate-pulse"></div></TableCell>
                          <TableCell><div className="h-4 bg-muted rounded animate-pulse"></div></TableCell>
                          <TableCell><div className="h-4 bg-muted rounded animate-pulse"></div></TableCell>
                          <TableCell><div className="h-4 bg-muted rounded animate-pulse"></div></TableCell>
                        </TableRow>
                      ))
                    ) : medicalHistory.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                          <p>No medical history found</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      medicalHistory.map((entry: MedicalHistory) => (
                        <TableRow key={entry.id} className="hover:bg-muted/50" data-testid={`history-row-${entry.id}`}>
                          <TableCell data-testid={`text-history-date-${entry.id}`}>
                            {format(new Date(entry.visitDate), 'MMM dd, yyyy')}
                          </TableCell>
                          <TableCell data-testid={`text-history-patient-${entry.id}`}>
                            {getPatientName(entry.patientId)}
                          </TableCell>
                          <TableCell data-testid={`text-history-diagnosis-${entry.id}`}>
                            <div className="max-w-xs truncate">
                              {entry.diagnosis}
                            </div>
                          </TableCell>
                          <TableCell data-testid={`text-history-treatment-${entry.id}`}>
                            <div className="max-w-xs truncate">
                              {entry.treatment || 'N/A'}
                            </div>
                          </TableCell>
                          <TableCell data-testid={`text-history-symptoms-${entry.id}`}>
                            <div className="max-w-xs truncate">
                              {entry.symptoms || 'N/A'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditEntry(entry)}
                                title="Edit Entry"
                                data-testid={`button-edit-history-${entry.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteEntry(entry.id)}
                                title="Delete Entry"
                                disabled={deleteMutation.isPending}
                                data-testid={`button-delete-history-${entry.id}`}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Medical History Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingEntry ? "Edit Medical History" : "Add Medical History Entry"}
            </DialogTitle>
          </DialogHeader>
          <MedicalHistoryForm
            entry={editingEntry}
            onClose={handleFormClose}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
