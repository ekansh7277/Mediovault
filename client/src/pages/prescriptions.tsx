import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import PrescriptionForm from "@/components/PrescriptionForm";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Pill as PrescriptionIcon, Plus, Edit, Trash2 } from "lucide-react";
import type { Prescription } from "@shared/schema";

export default function Prescriptions() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPrescription, setEditingPrescription] = useState<Prescription | null>(null);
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

  const { data: prescriptions = [], isLoading: prescriptionsLoading } = useQuery({
    queryKey: ["/api/prescriptions"],
    retry: false,
  });

  const { data: patients = [] } = useQuery({
    queryKey: ["/api/patients"],
    retry: false,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/prescriptions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/prescriptions"] });
      toast({
        title: "Success",
        description: "Pill deleted successfully",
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
        description: "Failed to delete prescription",
        variant: "destructive",
      });
    },
  });

  const handleAddPrescription = () => {
    setEditingPrescription(null);
    setIsFormOpen(true);
  };

  const handleEditPrescription = (prescription: Prescription) => {
    setEditingPrescription(prescription);
    setIsFormOpen(true);
  };

  const handleDeletePrescription = (id: string) => {
    if (window.confirm("Are you sure you want to delete this prescription?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingPrescription(null);
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'Active':
        return 'default';
      case 'Completed':
        return 'secondary';
      case 'Discontinued':
        return 'destructive';
      default:
        return 'outline';
    }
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
        <Header title="Prescriptions" />
        
        <main className="flex-1 overflow-auto p-6 bg-muted/30">
          <div className="max-w-7xl mx-auto">
            
            {/* Header Actions */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-foreground">Pill Management</h2>
              
              <Button 
                onClick={handleAddPrescription}
                className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
                data-testid="button-add-prescription"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Pill
              </Button>
            </div>

            {/* Prescriptions Table */}
            <div className="bg-card rounded-xl border border-border shadow-sm">
              <div className="px-6 py-4 border-b border-border">
                <h3 className="text-lg font-semibold text-foreground">All Prescriptions</h3>
              </div>
              
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Pill ID</TableHead>
                      <TableHead>Patient</TableHead>
                      <TableHead>Medication</TableHead>
                      <TableHead>Dosage</TableHead>
                      <TableHead>Frequency</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {prescriptionsLoading ? (
                      [...Array(5)].map((_, i) => (
                        <TableRow key={i}>
                          <TableCell><div className="h-4 bg-muted rounded animate-pulse"></div></TableCell>
                          <TableCell><div className="h-4 bg-muted rounded animate-pulse"></div></TableCell>
                          <TableCell><div className="h-4 bg-muted rounded animate-pulse"></div></TableCell>
                          <TableCell><div className="h-4 bg-muted rounded animate-pulse"></div></TableCell>
                          <TableCell><div className="h-4 bg-muted rounded animate-pulse"></div></TableCell>
                          <TableCell><div className="h-4 bg-muted rounded animate-pulse"></div></TableCell>
                          <TableCell><div className="h-4 bg-muted rounded animate-pulse"></div></TableCell>
                        </TableRow>
                      ))
                    ) : prescriptions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          <PrescriptionIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                          <p>No prescriptions found</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      prescriptions.map((prescription: Prescription) => (
                        <TableRow key={prescription.id} className="hover:bg-muted/50" data-testid={`prescription-row-${prescription.id}`}>
                          <TableCell className="font-medium" data-testid={`text-prescription-id-${prescription.id}`}>
                            {prescription.prescriptionId}
                          </TableCell>
                          <TableCell data-testid={`text-prescription-patient-${prescription.id}`}>
                            {getPatientName(prescription.patientId)}
                          </TableCell>
                          <TableCell data-testid={`text-prescription-medication-${prescription.id}`}>
                            {prescription.medicationName}
                          </TableCell>
                          <TableCell data-testid={`text-prescription-dosage-${prescription.id}`}>
                            {prescription.dosage}
                          </TableCell>
                          <TableCell data-testid={`text-prescription-frequency-${prescription.id}`}>
                            {prescription.frequency}
                          </TableCell>
                          <TableCell>
                            <Badge variant={getStatusBadgeVariant(prescription.status)} data-testid={`badge-prescription-status-${prescription.id}`}>
                              {prescription.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditPrescription(prescription)}
                                title="Edit Pill"
                                data-testid={`button-edit-prescription-${prescription.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeletePrescription(prescription.id)}
                                title="Delete Pill"
                                disabled={deleteMutation.isPending}
                                data-testid={`button-delete-prescription-${prescription.id}`}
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

      {/* Pill Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingPrescription ? "Edit Pill" : "Add New Pill"}
            </DialogTitle>
          </DialogHeader>
          <PrescriptionForm
            prescription={editingPrescription}
            onClose={handleFormClose}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
