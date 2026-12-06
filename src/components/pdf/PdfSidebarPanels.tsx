import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, FileSearch, FileText, FolderTree, Search } from 'lucide-react';
import type { PDFDocumentProxy } from '../../lib/pdfjsBootstrap';
import type { ArabicSearchPageMatch } from '../../utils/pdfViewerUtils';

export interface PdfOutlineNode {
  title: string;
  dest: string | any[] | null;
  url: string | null;
  items: PdfOutlineNode[];
}

interface LazyThumbnailItemProps {
  pdfDoc: PDFDocumentProxy;
  pageNumber: number;
  isActive: boolean;
  onSelect: (pageNumber: number) => void;
}

const LazyThumbnailItem: React.FC<LazyThumbnailItemProps> = ({
  pdfDoc,
  pageNumber,
  isActive,
  onSelect,
}) => {
  const hostRef = useRef<HTMLButtonElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '180px 0px', threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || !pdfDoc) return;
    let cancelled = false;

    pdfDoc
      .getPage(pageNumber)
      .then((page) => {
        if (cancelled) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const targetWidth = 148;
        const thumbScale = targetWidth / Math.max(baseViewport.width, 1);
        const viewport = page.getViewport({ scale: thumbScale });

        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));

        return page
          .render({
            canvasContext: ctx,
            viewport,
          })
          .promise.then(() => {
            if (!cancelled) setRendered(true);
          });
      })
      .catch(() => {
        // Non-blocking thumbnail fallback
      });

    return () => {
      cancelled = true;
    };
  }, [visible, pdfDoc, pageNumber]);

  return (
    <button
      ref={hostRef}
      type="button"
      onClick={() => onSelect(pageNumber)}
      className={`w-full p-2 rounded-xl transition-all flex flex-col items-center gap-1.5 text-center ${
        isActive
          ? 'bg-emerald-500/20 ring-2 ring-emerald-400 text-white font-bold'
          : 'hover:bg-white/5 text-slate-400 hover:text-slate-100'
      }`}
    >
      <div className="bg-white rounded-md shadow-md overflow-hidden flex items-center justify-center w-[148px] min-h-[104px] relative">
        <canvas ref={canvasRef} className="max-w-full h-auto block" />
        {!rendered && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-100 text-slate-400">
            <FileText size={18} />
          </div>
        )}
      </div>
      <span className="text-[11px] font-mono">صفحة {pageNumber}</span>
    </button>
  );
};

interface OutlineTreeItemProps {
  node: PdfOutlineNode;
  depth?: number;
  onNavigate: (node: PdfOutlineNode) => void;
}

const OutlineTreeItem: React.FC<OutlineTreeItemProps> = ({ node, depth = 0, onNavigate }) => {
  const [expanded, setExpanded] = useState(depth < 1);
  const hasChildren = Array.isArray(node.items) && node.items.length > 0;

  return (
    <div className="space-y-0.5">
      <div
        className="flex items-center gap-1 rounded-lg hover:bg-white/10 transition-colors px-1.5 py-1.5"
        style={{ paddingInlineStart: `${depth * 14 + 6}px` }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="p-0.5 text-slate-400 hover:text-white rounded"
            aria-label={expanded ? 'طي القسم' : 'توسيع القسم'}
          >
            {expanded ? <ChevronDown size={14} /> : <ChevronLeft size={14} />}
          </button>
        ) : (
          <span className="w-4 shrink-0" />
        )}
        <button
          type="button"
          onClick={() => onNavigate(node)}
          className="flex-1 text-start text-xs text-slate-200 hover:text-emerald-300 leading-snug line-clamp-2"
          dir="auto"
        >
          {node.title || 'قسم بدون عنوان'}
        </button>
      </div>
      {hasChildren && expanded && (
        <div>
          {node.items.map((child, idx) => (
            <OutlineTreeItem
              key={`${child.title}-${idx}`}
              node={child}
              depth={depth + 1}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export interface PdfSidebarProps {
  activeTab: 'thumbnails' | 'outline' | 'search';
  onTabChange: (tab: 'thumbnails' | 'outline' | 'search') => void;
  pdfDoc: PDFDocumentProxy;
  numPages: number;
  currentPage: number;
  outline: PdfOutlineNode[];
  searchQuery: string;
  searchResults: ArabicSearchPageMatch[];
  isIndexingSearch: boolean;
  onSelectPage: (pageNumber: number) => void;
  onNavigateOutline: (node: PdfOutlineNode) => void;
  onClickSearchHit: (hit: ArabicSearchPageMatch) => void;
}

export const PdfSidebarPanels: React.FC<PdfSidebarProps> = ({
  activeTab,
  onTabChange,
  pdfDoc,
  numPages,
  currentPage,
  outline,
  searchQuery,
  searchResults,
  isIndexingSearch,
  onSelectPage,
  onNavigateOutline,
  onClickSearchHit,
}) => {
  return (
    <aside
      dir="rtl"
      className="absolute inset-y-0 start-0 md:static w-72 md:w-64 lg:w-72 bg-[#23262b] border-e border-white/10 flex flex-col shrink-0 z-20 shadow-2xl overflow-hidden"
    >
      {/* Sidebar Mode Tabs */}
      <div className="grid grid-cols-3 gap-1 p-2 bg-[#1c1f23] border-b border-white/10 shrink-0">
        <button
          type="button"
          onClick={() => onTabChange('thumbnails')}
          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
            activeTab === 'thumbnails'
              ? 'bg-emerald-600 text-white shadow'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <FileText size={13} />
          <span>المصغرات</span>
        </button>
        <button
          type="button"
          onClick={() => onTabChange('outline')}
          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
            activeTab === 'outline'
              ? 'bg-emerald-600 text-white shadow'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <FolderTree size={13} />
          <span>الفهرس</span>
        </button>
        <button
          type="button"
          onClick={() => onTabChange('search')}
          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
            activeTab === 'search'
              ? 'bg-emerald-600 text-white shadow'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Search size={13} />
          <span>النتائج</span>
          {searchResults.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-amber-500/25 text-amber-300 text-[10px] font-mono">
              {searchResults.length}
            </span>
          )}
        </button>
      </div>

      {/* Panel Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {activeTab === 'thumbnails' && (
          <>
            <div className="flex items-center justify-between px-1 pb-2 border-b border-white/10 text-[11px] font-bold text-slate-300">
              <span>مصغرات الصفحات</span>
              <span className="font-mono text-slate-400">{numPages} صفحة</span>
            </div>
            <div className="space-y-2">
              {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNum) => (
                <LazyThumbnailItem
                  key={pageNum}
                  pdfDoc={pdfDoc}
                  pageNumber={pageNum}
                  isActive={currentPage === pageNum}
                  onSelect={onSelectPage}
                />
              ))}
            </div>
          </>
        )}

        {activeTab === 'outline' && (
          <>
            <div className="flex items-center justify-between px-1 pb-2 border-b border-white/10 text-[11px] font-bold text-slate-300">
              <span>فهرس المحتويات</span>
              <span className="font-mono text-slate-400">{outline.length}</span>
            </div>
            {outline.length === 0 ? (
              <div className="py-10 px-3 text-center space-y-2 text-slate-400">
                <FolderTree size={28} className="mx-auto opacity-40" />
                <p className="text-xs leading-relaxed">
                  لا يحتوي هذا المستند على فهرس إشارات مرجعية مدمج. يمكنك استخدام المصغرات أو البحث العربي للتنقل.
                </p>
              </div>
            ) : (
              <div className="space-y-0.5">
                {outline.map((node, idx) => (
                  <OutlineTreeItem
                    key={`${node.title}-${idx}`}
                    node={node}
                    onNavigate={onNavigateOutline}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'search' && (
          <>
            <div className="flex items-center justify-between px-1 pb-2 border-b border-white/10 text-[11px] font-bold text-slate-300">
              <span>نتائج البحث الذكي</span>
              {searchResults.length > 0 && (
                <span className="font-mono text-emerald-400">
                  {searchResults.reduce((acc, r) => acc + r.matchCount, 0)} تطابق
                </span>
              )}
            </div>

            {isIndexingSearch ? (
              <div className="py-8 text-center text-xs text-slate-400">
                جاري فهرسة نصوص الصفحات العربية...
              </div>
            ) : !searchQuery.trim() ? (
              <div className="py-10 px-3 text-center space-y-2 text-slate-400">
                <FileSearch size={28} className="mx-auto opacity-40" />
                <p className="text-xs leading-relaxed">
                  اكتب كلمة أو عبارة في شريط البحث (Ctrl+F) للبحث داخل المستند مع تجاهل التشكيل وتطابق أشكال الألف تلقائياً.
                </p>
              </div>
            ) : searchResults.length === 0 ? (
              <div className="py-10 px-3 text-center space-y-2 text-slate-400">
                <FileSearch size={28} className="mx-auto opacity-40" />
                <p className="text-xs leading-relaxed">
                  لم يتم العثور على نتائج مطابقة لعبارة «{searchQuery}».
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {searchResults.map((hit) => (
                  <button
                    key={hit.pageNumber}
                    type="button"
                    onClick={() => onClickSearchHit(hit)}
                    className={`w-full text-start p-2.5 rounded-xl border transition-all space-y-1 ${
                      currentPage === hit.pageNumber
                        ? 'bg-emerald-500/15 border-emerald-400/50 text-white'
                        : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-emerald-300 font-mono">
                        صفحة {hit.pageNumber}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[10px]">
                        {hit.matchCount} تطابق
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-3" dir="auto">
                      {hit.snippet}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
};
