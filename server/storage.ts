import {
  users,
  patients,
  prescriptions,
  medicalHistory,
  type User,
  type UpsertUser,
  type Patient,
  type InsertPatient,
  type Prescription,
  type InsertPrescription,
  type MedicalHistory,
  type InsertMedicalHistory,
} from "@shared/schema";
import { db } from "./db";
import { eq, ilike, or, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Patient operations
  getPatients(searchTerm?: string): Promise<Patient[]>;
  getPatient(id: string): Promise<Patient | undefined>;
  createPatient(patient: InsertPatient): Promise<Patient>;
  updatePatient(id: string, patient: Partial<InsertPatient>): Promise<Patient>;
  deletePatient(id: string): Promise<void>;
  
  // Prescription operations
  getPrescriptions(patientId?: string): Promise<Prescription[]>;
  getPrescription(id: string): Promise<Prescription | undefined>;
  createPrescription(prescription: InsertPrescription): Promise<Prescription>;
  updatePrescription(id: string, prescription: Partial<InsertPrescription>): Promise<Prescription>;
  deletePrescription(id: string): Promise<void>;
  
  // Medical History operations
  getMedicalHistory(patientId?: string): Promise<MedicalHistory[]>;
  getMedicalHistoryEntry(id: string): Promise<MedicalHistory | undefined>;
  createMedicalHistoryEntry(entry: InsertMedicalHistory): Promise<MedicalHistory>;
  updateMedicalHistoryEntry(id: string, entry: Partial<InsertMedicalHistory>): Promise<MedicalHistory>;
  deleteMedicalHistoryEntry(id: string): Promise<void>;
  
  // Dashboard statistics
  getDashboardStats(): Promise<{
    totalPatients: number;
    activePrescriptions: number;
    todayAppointments: number;
    criticalAlerts: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Patient operations
  async getPatients(searchTerm?: string): Promise<Patient[]> {
    if (searchTerm) {
      return await db.select().from(patients).where(
        or(
          ilike(patients.firstName, `%${searchTerm}%`),
          ilike(patients.lastName, `%${searchTerm}%`),
          ilike(patients.patientId, `%${searchTerm}%`),
          ilike(patients.phoneNumber, `%${searchTerm}%`)
        )
      ).orderBy(desc(patients.createdAt));
    }
    
    return await db.select().from(patients).orderBy(desc(patients.createdAt));
  }

  async getPatient(id: string): Promise<Patient | undefined> {
    const [patient] = await db.select().from(patients).where(eq(patients.id, id));
    return patient;
  }

  async createPatient(patientData: InsertPatient): Promise<Patient> {
    // Generate patient ID
    const count = await db.select().from(patients);
    const patientId = `P-${new Date().getFullYear()}-${String(count.length + 1).padStart(3, '0')}`;
    
    const [patient] = await db
      .insert(patients)
      .values({ ...patientData, patientId })
      .returning();
    return patient;
  }

  async updatePatient(id: string, patientData: Partial<InsertPatient>): Promise<Patient> {
    const [patient] = await db
      .update(patients)
      .set({ ...patientData, updatedAt: new Date() })
      .where(eq(patients.id, id))
      .returning();
    return patient;
  }

  async deletePatient(id: string): Promise<void> {
    await db.delete(patients).where(eq(patients.id, id));
  }

  // Prescription operations
  async getPrescriptions(patientId?: string): Promise<Prescription[]> {
    if (patientId) {
      return await db.select().from(prescriptions)
        .where(eq(prescriptions.patientId, patientId))
        .orderBy(desc(prescriptions.createdAt));
    }
    
    return await db.select().from(prescriptions).orderBy(desc(prescriptions.createdAt));
  }

  async getPrescription(id: string): Promise<Prescription | undefined> {
    const [prescription] = await db.select().from(prescriptions).where(eq(prescriptions.id, id));
    return prescription;
  }

  async createPrescription(prescriptionData: InsertPrescription): Promise<Prescription> {
    // Generate prescription ID
    const count = await db.select().from(prescriptions);
    const prescriptionId = `RX-${new Date().getFullYear()}-${String(count.length + 1).padStart(3, '0')}`;
    
    const [prescription] = await db
      .insert(prescriptions)
      .values({ ...prescriptionData, prescriptionId })
      .returning();
    return prescription;
  }

  async updatePrescription(id: string, prescriptionData: Partial<InsertPrescription>): Promise<Prescription> {
    const [prescription] = await db
      .update(prescriptions)
      .set({ ...prescriptionData, updatedAt: new Date() })
      .where(eq(prescriptions.id, id))
      .returning();
    return prescription;
  }

  async deletePrescription(id: string): Promise<void> {
    await db.delete(prescriptions).where(eq(prescriptions.id, id));
  }

  // Medical History operations
  async getMedicalHistory(patientId?: string): Promise<MedicalHistory[]> {
    if (patientId) {
      return await db.select().from(medicalHistory)
        .where(eq(medicalHistory.patientId, patientId))
        .orderBy(desc(medicalHistory.visitDate));
    }
    
    return await db.select().from(medicalHistory).orderBy(desc(medicalHistory.visitDate));
  }

  async getMedicalHistoryEntry(id: string): Promise<MedicalHistory | undefined> {
    const [entry] = await db.select().from(medicalHistory).where(eq(medicalHistory.id, id));
    return entry;
  }

  async createMedicalHistoryEntry(entryData: InsertMedicalHistory): Promise<MedicalHistory> {
    const [entry] = await db
      .insert(medicalHistory)
      .values(entryData)
      .returning();
    return entry;
  }

  async updateMedicalHistoryEntry(id: string, entryData: Partial<InsertMedicalHistory>): Promise<MedicalHistory> {
    const [entry] = await db
      .update(medicalHistory)
      .set({ ...entryData, updatedAt: new Date() })
      .where(eq(medicalHistory.id, id))
      .returning();
    return entry;
  }

  async deleteMedicalHistoryEntry(id: string): Promise<void> {
    await db.delete(medicalHistory).where(eq(medicalHistory.id, id));
  }

  // Dashboard statistics
  async getDashboardStats(): Promise<{
    totalPatients: number;
    activePrescriptions: number;
    todayAppointments: number;
    criticalAlerts: number;
  }> {
    const [totalPatientsResult] = await db.select().from(patients);
    const totalPatients = totalPatientsResult ? await db.select().from(patients).then(rows => rows.length) : 0;
    
    const activePrescriptions = await db.select().from(prescriptions)
      .where(eq(prescriptions.status, 'Active'))
      .then(rows => rows.length);
    
    const criticalPatients = await db.select().from(patients)
      .where(eq(patients.status, 'Critical'))
      .then(rows => rows.length);
    
    return {
      totalPatients,
      activePrescriptions,
      todayAppointments: 0, // This would need appointment table
      criticalAlerts: criticalPatients,
    };
  }
}

export const storage = new DatabaseStorage();
