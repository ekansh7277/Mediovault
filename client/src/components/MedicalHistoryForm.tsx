import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { insertMedicalHistorySchema, type MedicalHistory, type InsertMedicalHistory } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

interface MedicalHistoryFormProps {
  entry?: MedicalHistory | null;
  onClose: () => void;
}

export default function MedicalHistoryForm({ entry, onClose }: MedicalHistoryFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: patients = [] } = useQuery({
    queryKey: ["/api/patients"],
    retry: false,
  });

  const form = useForm<InsertMedicalHistory>({
    resolver: zodResolver(insertMedicalHistorySchema),
    defaultValues: {
      patientId: entry?.patientId || "",
      visitDate: entry?.visitDate || new Date(),
      diagnosis: entry?.diagnosis || "",
      treatment: entry?.treatment || "",
      symptoms: entry?.symptoms || "",
      vitalSigns: entry?.vitalSigns || null,
      notes: entry?.notes || "",
      doctorId: user?.id || "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: InsertMedicalHistory) => {
      // Ensure dates are properly formatted for API
      const payload = {
        ...data,
        visitDate: data.visitDate ? new Date(data.visitDate).toISOString() : undefined,
      };
      
      if (entry) {
        return await apiRequest("PUT", `/api/medical-history/${entry.id}`, payload);
      } else {
        return await apiRequest("POST", "/api/medical-history", payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/medical-history"] });
      toast({
        title: "Success",
        description: entry ? "Medical history updated successfully" : "Medical history entry created successfully",
      });
      onClose();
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
        description: entry ? "Failed to update medical history" : "Failed to create medical history entry",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertMedicalHistory) => {
    mutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="patientId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Patient *</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-history-patient">
                    <SelectValue placeholder="Select Patient" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {patients.map((patient) => (
                    <SelectItem key={patient.id} value={patient.id}>
                      {patient.firstName} {patient.lastName} - {patient.patientId}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="visitDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Visit Date *</FormLabel>
              <FormControl>
                <Input 
                  type="date" 
                  {...field} 
                  value={field.value ? new Date(field.value).toISOString().split('T')[0] : ''}
                  onChange={(e) => field.onChange(new Date(e.target.value))}
                  data-testid="input-visit-date"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="diagnosis"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Diagnosis *</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  rows={3} 
                  placeholder="Enter the diagnosis..."
                  className="resize-none"
                  data-testid="textarea-diagnosis"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="treatment"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Treatment</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  rows={3} 
                  placeholder="Enter the treatment plan..."
                  className="resize-none"
                  data-testid="textarea-treatment"
                  value={field.value || ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="symptoms"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Symptoms</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  rows={3} 
                  placeholder="Enter the patient's symptoms..."
                  className="resize-none"
                  data-testid="textarea-symptoms"
                  value={field.value || ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Additional Notes</FormLabel>
              <FormControl>
                <Textarea 
                  {...field} 
                  rows={3} 
                  placeholder="Any additional notes or observations..."
                  className="resize-none"
                  data-testid="textarea-notes"
                  value={field.value || ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="flex justify-end space-x-4 pt-4 border-t border-border">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onClose}
            data-testid="button-cancel-history"
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={mutation.isPending}
            className="bg-accent text-accent-foreground hover:bg-accent/90"
            data-testid="button-save-history"
          >
            {mutation.isPending ? "Saving..." : entry ? "Update Entry" : "Save Entry"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
