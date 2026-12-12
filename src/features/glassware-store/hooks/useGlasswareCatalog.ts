import { useMemo, useState } from 'react';
import { useFirestoreCollection } from '../../../hooks/useFirestoreCollection';
import { GlasswareItem, GlasswareStatus } from '../../../lib/api/glassware';
import { GLASSWARE_CATALOG } from '../../../data/glasswareCatalog';
import {
  sortGlasswareItems,
  GlasswareSortField,
  GlasswareSortDirection,
  normalizeArabicSortText,
} from '../../../utils/glasswareSortUtils';

export type GlasswareCatalogItem = GlasswareItem;

export interface UseGlasswareCatalogResult {
  items: GlasswareCatalogItem[];
  categories: string[];
  loading: boolean;
  error: string | null;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: string | null;
  setSelectedCategory: (c: string | null) => void;
  statusFilter: 'all' | GlasswareStatus;
  setStatusFilter: (s: 'all' | GlasswareStatus) => void;
  sortField: GlasswareSortField;
  setSortField: (f: GlasswareSortField) => void;
  sortDirection: GlasswareSortDirection;
  setSortDirection: (d: GlasswareSortDirection) => void;
  stats: {
    totalTypes: number;
    totalUnits: number;
    issueCount: number;
  };
  invalidate: () => Promise<void>;
}

export function useGlasswareCatalog(): UseGlasswareCatalogResult {
  const { data: rawItems, loading, error, invalidate } =
    useFirestoreCollection<GlasswareItem>('glassware_inventory');

  const itemsList = useMemo<GlasswareItem[]>(
    () => (Array.isArray(rawItems) ? rawItems : []),
    [rawItems]
  );

  const categories = useMemo(() => {
    const catSet = new Set<string>();
    itemsList.forEach((item) => {
      if (item.type && item.type.trim()) {
        catSet.add(item.type.trim());
      }
    });
    if (catSet.size === 0) {
      GLASSWARE_CATALOG.forEach((tpl) => {
        if (tpl.type && tpl.type.trim()) catSet.add(tpl.type.trim());
      });
    }
    return Array.from(catSet);
  }, [itemsList]);

  const stats = useMemo(() => {
    const totalTypes = itemsList.length;
    const totalUnits = itemsList.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
    const issueCount = itemsList.filter((item) => item.status && item.status !== 'جيدة').length;
    return { totalTypes, totalUnits, issueCount };
  }, [itemsList]);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | GlasswareStatus>('all');
  const [sortField, setSortField] = useState<GlasswareSortField>('nameAr');
  const [sortDirection, setSortDirection] = useState<GlasswareSortDirection>('asc');

  const filteredItems = useMemo(() => {
    const q = normalizeArabicSortText(searchQuery);

    let result = itemsList.filter((item) => {
      if (selectedCategory && (item.type || '').trim() !== selectedCategory) {
        return false;
      }
      if (statusFilter !== 'all' && item.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const arMatch = normalizeArabicSortText(item.nameAr).includes(q);
      const frMatch = (item.designationFr || '').toLowerCase().includes(q);
      const locMatch = normalizeArabicSortText(item.location).includes(q);
      const typeMatch = normalizeArabicSortText(item.type).includes(q);
      return arMatch || frMatch || locMatch || typeMatch;
    });

    result = sortGlasswareItems(result, sortField, sortDirection);
    return result;
  }, [itemsList, searchQuery, selectedCategory, statusFilter, sortField, sortDirection]);

  return useMemo(
    () => ({
      items: filteredItems,
      categories,
      loading,
      error: error instanceof Error ? error.message : error ? String(error) : null,
      searchQuery,
      setSearchQuery,
      selectedCategory,
      setSelectedCategory,
      statusFilter,
      setStatusFilter,
      sortField,
      setSortField,
      sortDirection,
      setSortDirection,
      stats,
      invalidate,
    }),
    [
      filteredItems,
      categories,
      loading,
      error,
      searchQuery,
      selectedCategory,
      statusFilter,
      sortField,
      sortDirection,
      stats,
      invalidate,
    ]
  );
}
