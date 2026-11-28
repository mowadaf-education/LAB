import express from 'express';
import { db } from '../db/index.ts';
import {
  chemicals,
  equipment,
  teachers,
  studentClasses,
  labSessions,
  labSchedule,
  glasswareInventory,
  equipmentScrapping,
  maintenanceLogs,
  labUsageLogs,
} from '../db/schema.ts';
import { requireAuth, AuthRequest } from '../middleware/auth.ts';
import { eq, and, desc, inArray } from 'drizzle-orm';

const router = express.Router();

router.use(requireAuth);

const MAX_BULK_ITEMS = 250;

function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 11);
}

function pickAllowed<T extends Record<string, any>>(obj: any, allowedKeys: string[]): Partial<T> {
  const result: Record<string, any> = {};
  if (!obj || typeof obj !== 'object') return result as Partial<T>;
  for (const key of allowedKeys) {
    if (obj[key] !== undefined) {
      result[key] = obj[key];
    }
  }
  return result as Partial<T>;
}

// Allowlists strictly aligned with Drizzle schema columns in src/db/schema.ts
const chemicalAllowedFields = [
  'nameEn', 'nameAr', 'formula', 'casNumber', 'storageTemp', 'unit',
  'quantity', 'state', 'hazardClass', 'ghs', 'shelf', 'expiryDate', 'notes',
];

const equipmentAllowedFields = [
  'name', 'type', 'serialNumber', 'status', 'totalQuantity',
  'availableQuantity', 'brokenQuantity', 'lastCalibration',
  'nextCalibration', 'supplier', 'location', 'notes', 'source',
  'price', 'registrationDate', 'exitDate', 'foundationalInventory',
  'decennialReview', 'smartNameAr', 'smartDescriptionAr',
  'imageKeyword', 'lastSmartUpdate',
];

const teacherAllowedFields = [
  'functionalCode', 'firstName', 'lastName', 'name', 'birthDate',
  'rank', 'subject', 'grade', 'effectiveDate', 'email', 'levels',
];

const studentClassAllowedFields = [
  'name', 'level', 'academicYear', 'groups',
];

const labSessionAllowedFields = [
  'classId', 'className', 'groupName', 'teacherName', 'roomName',
  'benches', 'status', 'date', 'incidents',
];

const labScheduleAllowedFields = [
  'labName', 'day', 'time', 'teacher', 'subject', 'group', 'status',
];

const glasswareAllowedFields = [
  'designationFr', 'nameAr', 'type', 'unit', 'quantity',
  'status', 'location', 'notes',
];

const equipmentScrappingAllowedFields = [
  'pvNumber', 'date', 'location', 'committeeMembers', 'scrapItems', 'proposalData', 'status',
];

const maintenanceLogsAllowedFields = [
  'equipmentId', 'equipmentName', 'issue', 'technician', 'status',
  'priority', 'cost', 'startDate', 'completionDate', 'notes',
];

const labUsageLogsAllowedFields = [
  'date', 'teacherName', 'className', 'groupName', 'experimentTitle',
  'consumedItems', 'notes', 'signed',
];

function getSchoolId(req: AuthRequest, res: express.Response): string | null {
  const schoolId = req.schoolId || req.user?.uid;
  if (!schoolId) {
    res.status(401).json({ error: 'Unauthorized: School ID could not be identified' });
    return null;
  }
  return schoolId;
}

function normalizeChemicalPayload(raw: any) {
  const cleaned = pickAllowed(raw, chemicalAllowedFields) as Record<string, any>;
  if (cleaned.quantity !== undefined) {
    cleaned.quantity = Math.max(0, Math.round(Number(cleaned.quantity) || 0));
  }
  return cleaned;
}

function prepareChemicalInsert(raw: any, schoolId: string) {
  const cleaned = normalizeChemicalPayload(raw);
  const fallbackName = String(raw?.name || cleaned.nameAr || cleaned.nameEn || 'مادة كيميائية').trim();
  return {
    ...cleaned,
    id: raw?.id || generateId(),
    schoolId,
    nameEn: String(cleaned.nameEn || fallbackName),
    nameAr: String(cleaned.nameAr || fallbackName),
    unit: String(cleaned.unit || 'g'),
    quantity: cleaned.quantity !== undefined ? cleaned.quantity : 0,
    ghs: Array.isArray(cleaned.ghs) ? cleaned.ghs : [],
  };
}

// --- Chemicals ---
router.get('/chemicals', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const data = await db.select().from(chemicals).where(eq(chemicals.schoolId, schoolId));
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch chemicals' });
  }
});

router.put('/chemicals/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    const cleaned = normalizeChemicalPayload(req.body);
    const [updated] = await db.update(chemicals)
      .set({ ...cleaned, updatedAt: new Date() })
      .where(and(eq(chemicals.id, id), eq(chemicals.schoolId, schoolId)))
      .returning();
    if (!updated) return res.status(404).json({ error: 'Chemical not found' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update chemical' });
  }
});

router.delete('/chemicals/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    await db.delete(chemicals).where(and(eq(chemicals.id, id), eq(chemicals.schoolId, schoolId)));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete chemical' });
  }
});

router.post('/chemicals', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const newChemical = prepareChemicalInsert(req.body, schoolId);
    const [inserted] = await db.insert(chemicals).values(newChemical as any).returning();
    res.json(inserted);
  } catch (error) {
    res.status(500).json({ error: 'Failed to insert chemical' });
  }
});

router.post('/chemicals/bulk', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const items = Array.isArray(req.body) ? req.body : req.body.items;
    if (!items || !items.length) return res.status(400).json({ error: 'No items provided' });
    if (items.length > MAX_BULK_ITEMS) {
      return res.status(400).json({ error: `Payload too large: maximum ${MAX_BULK_ITEMS} items allowed per bulk request` });
    }
    const formatted = items.map((item: any) => prepareChemicalInsert(item, schoolId));
    const inserted = await db.insert(chemicals).values(formatted as any).returning();
    res.json(inserted);
  } catch (error) {
    res.status(500).json({ error: 'Failed to bulk insert chemicals' });
  }
});

router.post('/chemicals/bulk-delete', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const ids = Array.isArray(req.body?.ids)
      ? req.body.ids.filter((id: any) => typeof id === 'string' && id.trim().length > 0)
      : [];
    if (ids.length === 0) {
      return res.status(400).json({ error: 'No chemical IDs provided' });
    }
    if (ids.length > MAX_BULK_ITEMS) {
      return res.status(400).json({ error: `Payload too large: maximum ${MAX_BULK_ITEMS} items allowed per bulk request` });
    }
    await db
      .delete(chemicals)
      .where(and(inArray(chemicals.id, ids), eq(chemicals.schoolId, schoolId)));
    res.json({ success: true, deletedCount: ids.length });
  } catch (error) {
    console.error('Failed to bulk delete chemicals:', error);
    res.status(500).json({ error: 'Failed to bulk delete chemicals' });
  }
});

// --- Equipment ---
router.get('/equipment', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const data = await db.select().from(equipment).where(eq(equipment.schoolId, schoolId));
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch equipment' });
  }
});

router.put('/equipment/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    const cleaned = pickAllowed(req.body, equipmentAllowedFields) as Record<string, any>;
    if (cleaned.totalQuantity !== undefined) cleaned.totalQuantity = Math.max(0, Math.round(Number(cleaned.totalQuantity) || 0));
    if (cleaned.availableQuantity !== undefined) cleaned.availableQuantity = Math.max(0, Math.round(Number(cleaned.availableQuantity) || 0));
    if (cleaned.brokenQuantity !== undefined) cleaned.brokenQuantity = Math.max(0, Math.round(Number(cleaned.brokenQuantity) || 0));
    const [updated] = await db.update(equipment)
      .set({ ...cleaned, updatedAt: new Date() })
      .where(and(eq(equipment.id, id), eq(equipment.schoolId, schoolId)))
      .returning();
    if (!updated) return res.status(404).json({ error: 'Equipment not found' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update equipment' });
  }
});

router.delete('/equipment/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    await db.delete(equipment).where(and(eq(equipment.id, id), eq(equipment.schoolId, schoolId)));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete equipment' });
  }
});

router.post('/equipment', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const id = req.body.id || generateId();
    const cleaned = pickAllowed(req.body, equipmentAllowedFields) as Record<string, any>;
    const newEquipment = {
      name: 'صنف بدون اسم',
      type: 'other',
      status: 'functional',
      ...cleaned,
      totalQuantity: Math.max(0, Math.round(Number(cleaned.totalQuantity) || 0)),
      availableQuantity: Math.max(0, Math.round(Number(cleaned.availableQuantity) || 0)),
      brokenQuantity: Math.max(0, Math.round(Number(cleaned.brokenQuantity) || 0)),
      id,
      schoolId,
    };
    const [inserted] = await db.insert(equipment).values(newEquipment as any).returning();
    res.json(inserted);
  } catch (error) {
    res.status(500).json({ error: 'Failed to insert equipment' });
  }
});

router.post('/equipment/bulk', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const items = Array.isArray(req.body) ? req.body : req.body.items;
    if (!items || !items.length) return res.status(400).json({ error: 'No items provided' });
    if (items.length > MAX_BULK_ITEMS) {
      return res.status(400).json({ error: `Payload too large: maximum ${MAX_BULK_ITEMS} items allowed per bulk request` });
    }
    const formatted = items.map((item: any) => {
      const cleaned = pickAllowed(item, equipmentAllowedFields) as Record<string, any>;
      return {
        name: 'صنف بدون اسم',
        type: 'other',
        status: 'functional',
        ...cleaned,
        totalQuantity: Math.max(0, Math.round(Number(cleaned.totalQuantity) || 0)),
        availableQuantity: Math.max(0, Math.round(Number(cleaned.availableQuantity) || 0)),
        brokenQuantity: Math.max(0, Math.round(Number(cleaned.brokenQuantity) || 0)),
        id: item.id || generateId(),
        schoolId,
      };
    });
    const inserted = await db.insert(equipment).values(formatted as any).returning();
    res.json(inserted);
  } catch (error) {
    res.status(500).json({ error: 'Failed to bulk insert equipment' });
  }
});

router.post('/equipment/bulk-delete', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const ids = Array.isArray(req.body?.ids)
      ? req.body.ids.filter((id: any) => typeof id === 'string' && id.trim().length > 0)
      : [];
    if (ids.length === 0) {
      return res.status(400).json({ error: 'No equipment IDs provided' });
    }
    if (ids.length > MAX_BULK_ITEMS) {
      return res.status(400).json({ error: `Payload too large: maximum ${MAX_BULK_ITEMS} items allowed per bulk request` });
    }
    await db
      .delete(equipment)
      .where(and(inArray(equipment.id, ids), eq(equipment.schoolId, schoolId)));
    res.json({ success: true, deletedCount: ids.length });
  } catch (error) {
    console.error('Failed to bulk delete equipment:', error);
    res.status(500).json({ error: 'Failed to bulk delete equipment' });
  }
});

// --- Teachers ---
router.get('/teachers', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const data = await db.select().from(teachers).where(eq(teachers.schoolId, schoolId));
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch teachers' });
  }
});

router.put('/teachers/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    const cleaned = pickAllowed(req.body, teacherAllowedFields);
    const [updated] = await db.update(teachers)
      .set({ ...cleaned, updatedAt: new Date() })
      .where(and(eq(teachers.id, id), eq(teachers.schoolId, schoolId)))
      .returning();
    if (!updated) return res.status(404).json({ error: 'Teacher not found' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update teacher' });
  }
});

router.delete('/teachers/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    await db.delete(teachers).where(and(eq(teachers.id, id), eq(teachers.schoolId, schoolId)));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete teacher' });
  }
});

router.post('/teachers', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const id = req.body.id || generateId();
    const cleaned = pickAllowed(req.body, teacherAllowedFields) as Record<string, any>;
    const firstName = String(cleaned.firstName || '');
    const lastName = String(cleaned.lastName || '');
    const fullName = String(cleaned.name || `${firstName} ${lastName}`.trim() || '');
    const newTeacher = {
      ...cleaned,
      id,
      schoolId,
      firstName,
      lastName,
      name: fullName,
      levels: Array.isArray(cleaned.levels) ? cleaned.levels : [],
    };
    const [inserted] = await db.insert(teachers).values(newTeacher as any).returning();
    res.json(inserted);
  } catch (error) {
    console.error('Failed to insert teacher:', error);
    res.status(500).json({ error: 'Failed to insert teacher' });
  }
});

router.post('/teachers/bulk', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const items = Array.isArray(req.body) ? req.body : req.body.items;
    if (!items || !items.length) return res.status(400).json({ error: 'No items provided' });
    if (items.length > MAX_BULK_ITEMS) {
      return res.status(400).json({ error: `Payload too large: maximum ${MAX_BULK_ITEMS} items allowed per bulk request` });
    }
    const formatted = items.map((item: any) => {
      const cleaned = pickAllowed(item, teacherAllowedFields) as Record<string, any>;
      const firstName = String(cleaned.firstName || '');
      const lastName = String(cleaned.lastName || '');
      const fullName = String(cleaned.name || `${firstName} ${lastName}`.trim() || '');
      return {
        ...cleaned,
        id: item.id || generateId(),
        schoolId,
        firstName,
        lastName,
        name: fullName,
        levels: Array.isArray(cleaned.levels) ? cleaned.levels : [],
      };
    });
    const inserted = await db.insert(teachers).values(formatted as any).returning();
    res.json(inserted);
  } catch (error) {
    console.error('Failed to bulk insert teachers:', error);
    res.status(500).json({ error: 'Failed to bulk insert teachers' });
  }
});

router.post('/teachers/bulk-delete', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.filter((id: any) => typeof id === 'string' && id.trim()) : [];
    if (ids.length === 0) return res.status(400).json({ error: 'No teacher IDs provided' });
    if (ids.length > MAX_BULK_ITEMS) {
      return res.status(400).json({ error: `Payload too large: maximum ${MAX_BULK_ITEMS} items allowed per bulk request` });
    }
    await db.delete(teachers).where(and(inArray(teachers.id, ids), eq(teachers.schoolId, schoolId)));
    res.json({ success: true, deletedCount: ids.length });
  } catch (error) {
    console.error('Failed to bulk delete teachers:', error);
    res.status(500).json({ error: 'Failed to bulk delete teachers' });
  }
});

// --- Student Classes ---
router.get('/student-classes', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const data = await db.select().from(studentClasses).where(eq(studentClasses.schoolId, schoolId));
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch student classes' });
  }
});

router.post('/student-classes', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const id = req.body.id || generateId();
    const cleaned = pickAllowed(req.body, studentClassAllowedFields) as Record<string, any>;
    const [inserted] = await db.insert(studentClasses).values({
      ...cleaned,
      id,
      schoolId,
      name: String(cleaned.name || 'قسم'),
      level: String(cleaned.level || '1'),
      groups: Array.isArray(cleaned.groups) ? cleaned.groups : [],
    } as any).returning();
    res.json(inserted);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create student class' });
  }
});

router.put('/student-classes/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    const cleaned = pickAllowed(req.body, studentClassAllowedFields);
    const [updated] = await db.update(studentClasses)
      .set({ ...cleaned, updatedAt: new Date() })
      .where(and(eq(studentClasses.id, id), eq(studentClasses.schoolId, schoolId)))
      .returning();
    if (!updated) return res.status(404).json({ error: 'Student class not found' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update student class' });
  }
});

router.delete('/student-classes/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    await db.delete(studentClasses).where(and(eq(studentClasses.id, id), eq(studentClasses.schoolId, schoolId)));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete student class' });
  }
});

// --- Lab Sessions ---
router.get('/lab-sessions', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const data = await db.select().from(labSessions).where(eq(labSessions.schoolId, schoolId)).orderBy(desc(labSessions.createdAt));
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch lab sessions' });
  }
});

router.post('/lab-sessions', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const id = req.body.id || generateId();
    const cleaned = pickAllowed(req.body, labSessionAllowedFields) as Record<string, any>;
    const [inserted] = await db.insert(labSessions).values({
      ...cleaned,
      id,
      schoolId,
      className: String(cleaned.className || 'قسم'),
      groupName: String(cleaned.groupName || 'الفوج 1'),
      teacherName: String(cleaned.teacherName || ''),
      roomName: String(cleaned.roomName || 'المخبر 1'),
      benches: Math.max(1, Math.round(Number(cleaned.benches) || 12)),
      status: String(cleaned.status || 'active'),
      incidents: Array.isArray(cleaned.incidents) ? cleaned.incidents : [],
    } as any).returning();
    res.json(inserted);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create lab session' });
  }
});

router.put('/lab-sessions/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    const cleaned = pickAllowed(req.body, labSessionAllowedFields);
    const [updated] = await db.update(labSessions)
      .set({ ...cleaned, updatedAt: new Date() })
      .where(and(eq(labSessions.id, id), eq(labSessions.schoolId, schoolId)))
      .returning();
    if (!updated) return res.status(404).json({ error: 'Lab session not found' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update lab session' });
  }
});

router.delete('/lab-sessions/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    await db.delete(labSessions).where(and(eq(labSessions.id, id), eq(labSessions.schoolId, schoolId)));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete lab session' });
  }
});

// --- Lab Schedule ---
router.get('/lab-schedule', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const data = await db.select().from(labSchedule).where(eq(labSchedule.schoolId, schoolId));
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch lab schedule' });
  }
});

router.post('/lab-schedule', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const id = req.body.id || generateId();
    const cleaned = pickAllowed(req.body, labScheduleAllowedFields) as Record<string, any>;
    const [inserted] = await db.insert(labSchedule).values({
      ...cleaned,
      id,
      schoolId,
      labName: String(cleaned.labName || 'مخبر العلوم 1'),
      day: String(cleaned.day || 'الأحد'),
      time: String(cleaned.time || '08:00 - 09:00'),
      teacher: String(cleaned.teacher || ''),
      subject: String(cleaned.subject || 'فيزياء'),
      group: String(cleaned.group || ''),
      status: String(cleaned.status || 'confirmed'),
    } as any).returning();
    res.json(inserted);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create lab reservation' });
  }
});

router.put('/lab-schedule/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    const cleaned = pickAllowed(req.body, labScheduleAllowedFields);
    const [updated] = await db.update(labSchedule)
      .set({ ...cleaned, updatedAt: new Date() })
      .where(and(eq(labSchedule.id, id), eq(labSchedule.schoolId, schoolId)))
      .returning();
    if (!updated) return res.status(404).json({ error: 'Lab reservation not found' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update lab reservation' });
  }
});

router.delete('/lab-schedule/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    await db.delete(labSchedule).where(and(eq(labSchedule.id, id), eq(labSchedule.schoolId, schoolId)));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete lab reservation' });
  }
});

// --- Glassware Inventory ---
router.get('/glassware', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const data = await db.select().from(glasswareInventory).where(eq(glasswareInventory.schoolId, schoolId));
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch glassware' });
  }
});

router.post('/glassware', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const id = req.body.id || generateId();
    const cleaned = pickAllowed(req.body, glasswareAllowedFields);
    const [inserted] = await db.insert(glasswareInventory).values({
      ...cleaned,
      id,
      schoolId,
      nameAr: cleaned.nameAr || req.body.name || 'زجاجية مخبرية',
      type: cleaned.type || 'أخرى',
      unit: cleaned.unit || 'قطعة',
      quantity: Math.max(0, Math.round(Number(cleaned.quantity) || 0)),
      status: cleaned.status || 'جيدة',
    } as any).returning();
    res.json(inserted);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create glassware item' });
  }
});

router.post('/glassware/bulk', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const items = Array.isArray(req.body) ? req.body : req.body.items;
    if (!items || !items.length) return res.status(400).json({ error: 'No items provided' });
    if (items.length > MAX_BULK_ITEMS) {
      return res.status(400).json({ error: `Payload too large: maximum ${MAX_BULK_ITEMS} items allowed per bulk request` });
    }
    const formatted = items.map((item: any) => {
      const cleaned = pickAllowed(item, glasswareAllowedFields);
      return {
        ...cleaned,
        id: item.id || generateId(),
        schoolId,
        nameAr: cleaned.nameAr || item.name || 'زجاجية مخبرية',
        type: cleaned.type || 'أخرى',
        unit: cleaned.unit || 'قطعة',
        quantity: Math.max(0, Math.round(Number(cleaned.quantity) || 0)),
        status: cleaned.status || 'جيدة',
      };
    });
    const inserted = await db.insert(glasswareInventory).values(formatted as any).returning();
    res.json(inserted);
  } catch (error) {
    res.status(500).json({ error: 'Failed to bulk insert glassware' });
  }
});

router.post('/glassware/bulk-delete', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const ids = Array.isArray(req.body?.ids)
      ? req.body.ids.filter((id: any) => typeof id === 'string' && id.trim().length > 0)
      : [];
    if (ids.length === 0) {
      return res.status(400).json({ error: 'No glassware IDs provided' });
    }
    if (ids.length > MAX_BULK_ITEMS) {
      return res.status(400).json({ error: `Payload too large: maximum ${MAX_BULK_ITEMS} items allowed per bulk request` });
    }
    await db
      .delete(glasswareInventory)
      .where(and(inArray(glasswareInventory.id, ids), eq(glasswareInventory.schoolId, schoolId)));
    res.json({ success: true, deletedCount: ids.length });
  } catch (error) {
    console.error('Failed to bulk delete glassware:', error);
    res.status(500).json({ error: 'Failed to bulk delete glassware' });
  }
});

router.put('/glassware/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    const cleaned = pickAllowed(req.body, glasswareAllowedFields) as Record<string, any>;
    if (cleaned.quantity !== undefined) cleaned.quantity = Math.max(0, Math.round(Number(cleaned.quantity) || 0));
    const [updated] = await db.update(glasswareInventory)
      .set({ ...cleaned, updatedAt: new Date() })
      .where(and(eq(glasswareInventory.id, id), eq(glasswareInventory.schoolId, schoolId)))
      .returning();
    if (!updated) return res.status(404).json({ error: 'Glassware item not found' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update glassware' });
  }
});

router.delete('/glassware/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    await db.delete(glasswareInventory).where(and(eq(glasswareInventory.id, id), eq(glasswareInventory.schoolId, schoolId)));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete glassware' });
  }
});

// --- Equipment Scrapping ---
router.get('/equipment-scrapping', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const data = await db.select().from(equipmentScrapping).where(eq(equipmentScrapping.schoolId, schoolId)).orderBy(desc(equipmentScrapping.createdAt));
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch equipment scrapping records' });
  }
});

router.post('/equipment-scrapping', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const id = req.body.id || generateId();
    const cleaned = pickAllowed(req.body, equipmentScrappingAllowedFields) as Record<string, any>;
    const [inserted] = await db.insert(equipmentScrapping).values({
      ...cleaned,
      id,
      schoolId,
      committeeMembers: Array.isArray(cleaned.committeeMembers) ? cleaned.committeeMembers : [],
      scrapItems: Array.isArray(cleaned.scrapItems) ? cleaned.scrapItems : [],
      status: String(cleaned.status || 'submitted'),
    } as any).returning();
    res.json(inserted);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create scrapping record' });
  }
});

router.put('/equipment-scrapping/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    const cleaned = pickAllowed(req.body, equipmentScrappingAllowedFields);
    const [updated] = await db.update(equipmentScrapping)
      .set({ ...cleaned, updatedAt: new Date() })
      .where(and(eq(equipmentScrapping.id, id), eq(equipmentScrapping.schoolId, schoolId)))
      .returning();
    if (!updated) return res.status(404).json({ error: 'Scrapping record not found' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update scrapping record' });
  }
});

router.delete('/equipment-scrapping/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    await db.delete(equipmentScrapping).where(and(eq(equipmentScrapping.id, id), eq(equipmentScrapping.schoolId, schoolId)));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete scrapping record' });
  }
});

// --- Maintenance Logs ---
router.get('/maintenance', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const data = await db.select().from(maintenanceLogs).where(eq(maintenanceLogs.schoolId, schoolId)).orderBy(desc(maintenanceLogs.createdAt));
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch maintenance logs' });
  }
});

router.post('/maintenance', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const id = req.body.id || generateId();
    const cleaned = pickAllowed(req.body, maintenanceLogsAllowedFields) as Record<string, any>;
    const [inserted] = await db.insert(maintenanceLogs).values({
      ...cleaned,
      id,
      schoolId,
      equipmentName: String(cleaned.equipmentName || 'جهاز مخبري'),
      issue: String(cleaned.issue || 'صيانة دورية'),
      status: String(cleaned.status || 'pending'),
      priority: String(cleaned.priority || 'medium'),
    } as any).returning();
    res.json(inserted);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create maintenance log' });
  }
});

router.put('/maintenance/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    const cleaned = pickAllowed(req.body, maintenanceLogsAllowedFields);
    const [updated] = await db.update(maintenanceLogs)
      .set({ ...cleaned, updatedAt: new Date() })
      .where(and(eq(maintenanceLogs.id, id), eq(maintenanceLogs.schoolId, schoolId)))
      .returning();
    if (!updated) return res.status(404).json({ error: 'Maintenance log not found' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update maintenance log' });
  }
});

router.delete('/maintenance/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    await db.delete(maintenanceLogs).where(and(eq(maintenanceLogs.id, id), eq(maintenanceLogs.schoolId, schoolId)));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete maintenance log' });
  }
});

// --- Lab Usage Logs (Ministry Consumption Book) ---
router.get('/lab-usage-logs', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const data = await db.select().from(labUsageLogs).where(eq(labUsageLogs.schoolId, schoolId)).orderBy(desc(labUsageLogs.date));
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch lab usage logs' });
  }
});

router.post('/lab-usage-logs', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const id = req.body.id || generateId();
    const cleaned = pickAllowed(req.body, labUsageLogsAllowedFields) as Record<string, any>;
    const [inserted] = await db.insert(labUsageLogs).values({
      ...cleaned,
      id,
      schoolId,
      date: String(cleaned.date || new Date().toISOString().split('T')[0]),
      teacherName: String(cleaned.teacherName || ''),
      className: String(cleaned.className || ''),
      experimentTitle: String(cleaned.experimentTitle || ''),
      consumedItems: Array.isArray(cleaned.consumedItems) ? cleaned.consumedItems : [],
      signed: String(cleaned.signed || 'نعم'),
    } as any).returning();
    res.json(inserted);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create lab usage log' });
  }
});

router.put('/lab-usage-logs/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    const cleaned = pickAllowed(req.body, labUsageLogsAllowedFields);
    const [updated] = await db.update(labUsageLogs)
      .set({ ...cleaned, updatedAt: new Date() })
      .where(and(eq(labUsageLogs.id, id), eq(labUsageLogs.schoolId, schoolId)))
      .returning();
    if (!updated) return res.status(404).json({ error: 'Lab usage log not found' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update lab usage log' });
  }
});

router.delete('/lab-usage-logs/:id', async (req: AuthRequest, res) => {
  try {
    const schoolId = getSchoolId(req, res);
    if (!schoolId) return;
    const { id } = req.params;
    await db.delete(labUsageLogs).where(and(eq(labUsageLogs.id, id), eq(labUsageLogs.schoolId, schoolId)));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete lab usage log' });
  }
});

export default router;
