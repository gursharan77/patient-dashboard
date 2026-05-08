import { Router, Request, Response } from 'express';
import { FilterQuery } from 'mongoose';
import { Patient, IPatient, PatientStatus, PaginatedResponse } from '../models/patient.model';

const router = Router();

// ─── GET /api/patients ────────────────────────────────────────────────────────
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, status, page = '1', pageSize = '10' } = req.query;

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const pageSizeNum = Math.min(100, Math.max(1, parseInt(pageSize as string, 10) || 10));
    const skip = (pageNum - 1) * pageSizeNum;

    const filter: FilterQuery<IPatient> = {};

    if (status && ['active', 'pending', 'inactive'].includes(status as string)) {
      filter.status = status as PatientStatus;
    }

    if (search && typeof search === 'string' && search.trim()) {
      const searchRegex = { $regex: search.trim(), $options: 'i' };
      filter.$or = [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { email: searchRegex },
      ];
    }

    const [data, total] = await Promise.all([
      Patient.find(filter).skip(skip).limit(pageSizeNum).lean<IPatient[]>(),
      Patient.countDocuments(filter),
    ]);

    const response: PaginatedResponse<IPatient> = {
      data,
      total,
      page: pageNum,
      pageSize: pageSizeNum,
    };

    res.status(200).json(response);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ─── GET /api/patients/:id ────────────────────────────────────────────────────
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const patient = await Patient.findById(req.params.id).lean<IPatient>();
    if (!patient) {
      res.status(404).json({ error: 'Patient not found' });
      return;
    }
    res.status(200).json(patient);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ─── POST /api/patients ───────────────────────────────────────────────────────
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { firstName, lastName, email, dateOfBirth, status } = req.body as Partial<IPatient>;

    if (!firstName || !lastName || !email || !dateOfBirth) {
      res.status(400).json({ error: 'firstName, lastName, email, and dateOfBirth are required' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: 'Invalid email format' });
      return;
    }

    const dob = new Date(dateOfBirth);
    if (isNaN(dob.getTime()) || dob >= new Date()) {
      res.status(400).json({ error: 'Date of birth must be a valid past date' });
      return;
    }

    const existing = await Patient.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      res.status(400).json({ error: 'A patient with this email already exists' });
      return;
    }

    const patient = new Patient({ firstName, lastName, email, dateOfBirth, status });
    await patient.save();

    res.status(201).json(patient);
  } catch (error: unknown) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code: number }).code === 11000
    ) {
      res.status(400).json({ error: 'A patient with this email already exists' });
      return;
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ─── PUT /api/patients/:id ────────────────────────────────────────────────────
router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { status } = req.body as { status?: PatientStatus };

    if (!status || !['active', 'pending', 'inactive'].includes(status)) {
      res.status(400).json({ error: 'status must be one of: active, pending, inactive' });
      return;
    }

    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).lean<IPatient>();

    if (!patient) {
      res.status(404).json({ error: 'Patient not found' });
      return;
    }

    res.status(200).json(patient);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
