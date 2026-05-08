import 'dotenv/config';
import mongoose from 'mongoose';
import { Patient, PatientStatus } from '../models/patient.model';

const MONGODB_URI = process.env['MONGODB_URI'] ?? 'mongodb://localhost:27017/patient-dashboard';

interface SeedPatient {
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  status: PatientStatus;
  registeredDate: string;
}

const samplePatients: SeedPatient[] = [
  { firstName: 'Emma', lastName: 'Johnson', email: 'emma.johnson@email.com', dateOfBirth: '1990-03-15', status: 'active', registeredDate: '2024-01-10T08:00:00.000Z' },
  { firstName: 'Liam', lastName: 'Williams', email: 'liam.williams@email.com', dateOfBirth: '1985-07-22', status: 'active', registeredDate: '2024-01-15T09:30:00.000Z' },
  { firstName: 'Olivia', lastName: 'Brown', email: 'olivia.brown@email.com', dateOfBirth: '1992-11-05', status: 'pending', registeredDate: '2024-02-01T10:00:00.000Z' },
  { firstName: 'Noah', lastName: 'Jones', email: 'noah.jones@email.com', dateOfBirth: '1978-04-18', status: 'inactive', registeredDate: '2024-02-10T11:00:00.000Z' },
  { firstName: 'Ava', lastName: 'Garcia', email: 'ava.garcia@email.com', dateOfBirth: '1995-09-30', status: 'active', registeredDate: '2024-02-20T12:00:00.000Z' },
  { firstName: 'Elijah', lastName: 'Martinez', email: 'elijah.martinez@email.com', dateOfBirth: '1988-12-12', status: 'pending', registeredDate: '2024-03-01T08:30:00.000Z' },
  { firstName: 'Sophia', lastName: 'Davis', email: 'sophia.davis@email.com', dateOfBirth: '2000-06-25', status: 'active', registeredDate: '2024-03-05T09:00:00.000Z' },
  { firstName: 'James', lastName: 'Rodriguez', email: 'james.rodriguez@email.com', dateOfBirth: '1975-01-08', status: 'inactive', registeredDate: '2024-03-10T10:15:00.000Z' },
  { firstName: 'Isabella', lastName: 'Wilson', email: 'isabella.wilson@email.com', dateOfBirth: '1998-08-14', status: 'active', registeredDate: '2024-03-15T11:30:00.000Z' },
  { firstName: 'Oliver', lastName: 'Anderson', email: 'oliver.anderson@email.com', dateOfBirth: '1983-02-28', status: 'pending', registeredDate: '2024-03-20T13:00:00.000Z' },
  { firstName: 'Mia', lastName: 'Taylor', email: 'mia.taylor@email.com', dateOfBirth: '1991-05-17', status: 'active', registeredDate: '2024-04-01T08:00:00.000Z' },
  { firstName: 'William', lastName: 'Thomas', email: 'william.thomas@email.com', dateOfBirth: '1980-10-03', status: 'active', registeredDate: '2024-04-05T09:45:00.000Z' },
  { firstName: 'Charlotte', lastName: 'Jackson', email: 'charlotte.jackson@email.com', dateOfBirth: '1997-03-21', status: 'inactive', registeredDate: '2024-04-10T10:30:00.000Z' },
  { firstName: 'Benjamin', lastName: 'White', email: 'benjamin.white@email.com', dateOfBirth: '1973-07-09', status: 'pending', registeredDate: '2024-04-15T11:00:00.000Z' },
  { firstName: 'Amelia', lastName: 'Harris', email: 'amelia.harris@email.com', dateOfBirth: '1994-11-27', status: 'active', registeredDate: '2024-04-20T12:15:00.000Z' },
  { firstName: 'Lucas', lastName: 'Martin', email: 'lucas.martin@email.com', dateOfBirth: '1987-06-14', status: 'active', registeredDate: '2024-04-25T13:30:00.000Z' },
  { firstName: 'Harper', lastName: 'Thompson', email: 'harper.thompson@email.com', dateOfBirth: '2001-01-31', status: 'pending', registeredDate: '2024-05-01T08:00:00.000Z' },
  { firstName: 'Henry', lastName: 'Garcia', email: 'henry.garcia@email.com', dateOfBirth: '1969-09-05', status: 'inactive', registeredDate: '2024-05-05T09:30:00.000Z' },
  { firstName: 'Evelyn', lastName: 'Martinez', email: 'evelyn.martinez@email.com', dateOfBirth: '1996-04-16', status: 'active', registeredDate: '2024-05-10T10:00:00.000Z' },
  { firstName: 'Alexander', lastName: 'Robinson', email: 'alexander.robinson@email.com', dateOfBirth: '1982-12-07', status: 'pending', registeredDate: '2024-05-15T11:15:00.000Z' },
];

async function seed(): Promise<void> {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    await Patient.deleteMany({});
    console.log('🗑  Cleared existing patients');

    await Patient.insertMany(samplePatients);
    console.log(`🌱 Seeded ${samplePatients.length} patients`);

    await mongoose.disconnect();
    console.log('✅ Done — disconnected from MongoDB');
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

void seed();
