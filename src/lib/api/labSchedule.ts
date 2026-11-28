import { createHybridCollectionClient } from './hybridCollection';

export interface LabReservation {
  id: string;
  labName: string;
  day: string;
  time: string;
  teacher: string;
  subject: string;
  group: string;
  status: 'confirmed' | 'pending' | 'cancelled';
  createdAt?: any;
  updatedAt?: any;
}

const client = createHybridCollectionClient<LabReservation>({
  collectionKey: 'lab_schedule',
  endpoint: '/api/db/lab-schedule',
  buildDefaultPayload: (data) => ({
    labName: data.labName || 'مخبر العلوم 1',
    day: data.day || 'الأحد',
    time: data.time || '08:00 - 09:00',
    teacher: data.teacher || '',
    subject: data.subject || 'فيزياء',
    group: data.group || '',
    status: data.status || 'confirmed',
  }),
});

export const getLabSchedule = client.list;
export const createLabReservation = client.create;
export const updateLabReservation = client.update;
export const deleteLabReservation = client.remove;
