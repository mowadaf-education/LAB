import { Equipment } from '../../types/equipment';
import { createHybridCollectionClient } from './hybridCollection';

const client = createHybridCollectionClient<Equipment>({
  collectionKey: 'equipment',
  endpoint: '/api/db/equipment',
  buildDefaultPayload: (data) => ({
    name: data.name || 'صنف بدون اسم',
    type: data.type || 'other',
    status: data.status || 'functional',
    totalQuantity: Number(data.totalQuantity) || 0,
    availableQuantity: data.availableQuantity !== undefined ? Number(data.availableQuantity) : (Number(data.totalQuantity) || 0),
    brokenQuantity: Number(data.brokenQuantity) || 0,
  }),
});

export const getEquipment = client.list;
export const createEquipment = client.create;
export const updateEquipment = client.update;
export const deleteEquipment = client.remove;
export const createEquipmentBulk = client.createBulk;
export const deleteEquipmentBulk = client.removeBulk;
