import { createHybridCollectionClient } from './hybridCollection';

export interface ConsumedItem {
  name: string;
  quantity: number;
  unit: string;
  type: 'chemical' | 'equipment' | 'glassware';
}

export interface LabUsageLog {
  id: string;
  date: string;
  time?: string;
  teacherName: string;
  subject?: string;
  className: string;
  groupName?: string;
  labNumber?: string;
  experimentTitle: string;
  requestedTools?: string;
  consumedItems: ConsumedItem[];
  notes?: string;
  actions?: string;
  status?: 'returned' | 'in-use' | 'pending';
  signed?: string;
  createdAt?: any;
  updatedAt?: any;
}

const client = createHybridCollectionClient<LabUsageLog>({
  collectionKey: 'lab_usage_logs',
  endpoint: '/api/db/lab-usage-logs',
  buildDefaultPayload: (data) => ({
    date: data.date || new Date().toISOString().split('T')[0],
    teacherName: data.teacherName || '',
    className: data.className || '',
    experimentTitle: data.experimentTitle || '',
    consumedItems: Array.isArray(data.consumedItems) ? data.consumedItems : [],
    signed: data.signed || 'نعم',
  }),
});

export const getLabUsageLogs = client.list;
export const createLabUsageLog = client.create;
export const updateLabUsageLog = client.update;
export const deleteLabUsageLog = client.remove;
