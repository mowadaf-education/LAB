import { createHybridCollectionClient } from './hybridCollection';

export interface CommitteeMember {
  id: string;
  name: string;
  role: string;
  observations: string;
}

export interface ScrapItem {
  id: string;
  inventoryNum: string;
  name: string;
  acquisitionDate: string;
  quantity: number;
  reason: string;
  state: string;
  acquisitionValue: string;
  estimatedValue: string;
  notes: string;
}

export interface EquipmentScrappingRecord {
  id: string;
  pvNumber: string;
  date: string;
  location: string;
  committeeMembers: CommitteeMember[];
  scrapItems: ScrapItem[];
  proposalData?: any;
  status: string;
  createdAt?: any;
  updatedAt?: any;
}

const client = createHybridCollectionClient<EquipmentScrappingRecord>({
  collectionKey: 'equipment_scrapping',
  endpoint: '/api/db/equipment-scrapping',
  buildDefaultPayload: (data) => ({
    pvNumber: data.pvNumber || `PV-${Date.now()}`,
    date: data.date || new Date().toISOString().split('T')[0],
    location: data.location || 'المخبر',
    committeeMembers: Array.isArray(data.committeeMembers) ? data.committeeMembers : [],
    scrapItems: Array.isArray(data.scrapItems) ? data.scrapItems : [],
    status: data.status || 'submitted',
  }),
});

export const getEquipmentScrapping = client.list;
export const createEquipmentScrapping = client.create;
export const updateEquipmentScrapping = client.update;
export const deleteEquipmentScrapping = client.remove;
