import { Equipment } from '../../types/equipment';
import { classifyEquipmentType } from '../../utils/equipmentCategory';
import { createHybridCollectionClient } from './hybridCollection';

const client = createHybridCollectionClient<Equipment>({
  collectionKey: 'equipment',
  buildDefaultPayload: (data) => ({
    name: data.name || 'صنف بدون اسم',
    type: classifyEquipmentType({
      name: data.name,
      smartNameAr: data.smartNameAr,
      smartDescriptionAr: data.smartDescriptionAr,
      imageKeyword: data.imageKeyword,
      rawType: data.type,
    }),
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
