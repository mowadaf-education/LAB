import { createHybridCollectionClient } from './hybridCollection';

export interface MaintenanceLog {
  id: string;
  equipmentId?: string;
  equipmentName: string;
  issue: string;
  technician?: string;
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  cost?: string;
  startDate: string;
  completionDate?: string;
  notes?: string;
  createdAt?: any;
  updatedAt?: any;
}

const client = createHybridCollectionClient<MaintenanceLog>({
  collectionKey: 'maintenance',
  endpoint: '/api/db/maintenance',
  buildDefaultPayload: (data) => ({
    equipmentName: data.equipmentName || 'غير معروف',
    issue: data.issue || '',
    status: data.status || 'pending',
    priority: data.priority || 'medium',
    startDate: data.startDate || new Date().toISOString().split('T')[0],
  }),
});

export const getMaintenanceLogs = client.list;
export const createMaintenanceLog = client.create;
export const updateMaintenanceLog = client.update;
export const deleteMaintenanceLog = client.remove;
