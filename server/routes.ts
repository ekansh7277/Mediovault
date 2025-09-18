import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertPatientSchema, insertPrescriptionSchema, insertMedicalHistorySchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard routes
  app.get('/api/dashboard/stats', isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard statistics" });
    }
  });

  // Patient routes
  app.get('/api/patients', isAuthenticated, async (req, res) => {
    try {
      const searchTerm = req.query.search as string;
      const patients = await storage.getPatients(searchTerm);
      res.json(patients);
    } catch (error) {
      console.error("Error fetching patients:", error);
      res.status(500).json({ message: "Failed to fetch patients" });
    }
  });

  app.get('/api/patients/:id', isAuthenticated, async (req, res) => {
    try {
      const patient = await storage.getPatient(req.params.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      res.json(patient);
    } catch (error) {
      console.error("Error fetching patient:", error);
      res.status(500).json({ message: "Failed to fetch patient" });
    }
  });

  app.post('/api/patients', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertPatientSchema.parse({
        ...req.body,
        createdBy: req.user.claims.sub,
      });
      const patient = await storage.createPatient(validatedData);
      res.status(201).json(patient);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid patient data", errors: error.errors });
      }
      console.error("Error creating patient:", error);
      res.status(500).json({ message: "Failed to create patient" });
    }
  });

  app.put('/api/patients/:id', isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertPatientSchema.partial().parse(req.body);
      const patient = await storage.updatePatient(req.params.id, validatedData);
      res.json(patient);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid patient data", errors: error.errors });
      }
      console.error("Error updating patient:", error);
      res.status(500).json({ message: "Failed to update patient" });
    }
  });

  app.delete('/api/patients/:id', isAuthenticated, async (req, res) => {
    try {
      await storage.deletePatient(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting patient:", error);
      res.status(500).json({ message: "Failed to delete patient" });
    }
  });

  // Prescription routes
  app.get('/api/prescriptions', isAuthenticated, async (req, res) => {
    try {
      const patientId = req.query.patientId as string;
      const prescriptions = await storage.getPrescriptions(patientId);
      res.json(prescriptions);
    } catch (error) {
      console.error("Error fetching prescriptions:", error);
      res.status(500).json({ message: "Failed to fetch prescriptions" });
    }
  });

  app.get('/api/prescriptions/:id', isAuthenticated, async (req, res) => {
    try {
      const prescription = await storage.getPrescription(req.params.id);
      if (!prescription) {
        return res.status(404).json({ message: "Prescription not found" });
      }
      res.json(prescription);
    } catch (error) {
      console.error("Error fetching prescription:", error);
      res.status(500).json({ message: "Failed to fetch prescription" });
    }
  });

  app.post('/api/prescriptions', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertPrescriptionSchema.parse({
        ...req.body,
        prescribedBy: req.user.claims.sub,
      });
      const prescription = await storage.createPrescription(validatedData);
      res.status(201).json(prescription);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid prescription data", errors: error.errors });
      }
      console.error("Error creating prescription:", error);
      res.status(500).json({ message: "Failed to create prescription" });
    }
  });

  app.put('/api/prescriptions/:id', isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertPrescriptionSchema.partial().parse(req.body);
      const prescription = await storage.updatePrescription(req.params.id, validatedData);
      res.json(prescription);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid prescription data", errors: error.errors });
      }
      console.error("Error updating prescription:", error);
      res.status(500).json({ message: "Failed to update prescription" });
    }
  });

  app.delete('/api/prescriptions/:id', isAuthenticated, async (req, res) => {
    try {
      await storage.deletePrescription(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting prescription:", error);
      res.status(500).json({ message: "Failed to delete prescription" });
    }
  });

  // Medical History routes
  app.get('/api/medical-history', isAuthenticated, async (req, res) => {
    try {
      const patientId = req.query.patientId as string;
      const history = await storage.getMedicalHistory(patientId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching medical history:", error);
      res.status(500).json({ message: "Failed to fetch medical history" });
    }
  });

  app.get('/api/medical-history/:id', isAuthenticated, async (req, res) => {
    try {
      const entry = await storage.getMedicalHistoryEntry(req.params.id);
      if (!entry) {
        return res.status(404).json({ message: "Medical history entry not found" });
      }
      res.json(entry);
    } catch (error) {
      console.error("Error fetching medical history entry:", error);
      res.status(500).json({ message: "Failed to fetch medical history entry" });
    }
  });

  app.post('/api/medical-history', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertMedicalHistorySchema.parse({
        ...req.body,
        doctorId: req.user.claims.sub,
      });
      const entry = await storage.createMedicalHistoryEntry(validatedData);
      res.status(201).json(entry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid medical history data", errors: error.errors });
      }
      console.error("Error creating medical history entry:", error);
      res.status(500).json({ message: "Failed to create medical history entry" });
    }
  });

  app.put('/api/medical-history/:id', isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertMedicalHistorySchema.partial().parse(req.body);
      const entry = await storage.updateMedicalHistoryEntry(req.params.id, validatedData);
      res.json(entry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid medical history data", errors: error.errors });
      }
      console.error("Error updating medical history entry:", error);
      res.status(500).json({ message: "Failed to update medical history entry" });
    }
  });

  app.delete('/api/medical-history/:id', isAuthenticated, async (req, res) => {
    try {
      await storage.deleteMedicalHistoryEntry(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting medical history entry:", error);
      res.status(500).json({ message: "Failed to delete medical history entry" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
