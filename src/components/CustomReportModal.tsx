import React, { useState, useEffect } from 'react';
import { X, Download, Eye, Check, AlertCircle, Settings, FileText } from 'lucide-react';
import { useDataStore } from '../store/useDataStore';
import type { ReportField, CustomReportRequest, QueryFilter } from '../../shared/types';
import { cn } from '../lib/utils';

interface CustomReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentFilter?: QueryFilter;
}

const categoryLabels: Record<string, string> = {
  order: '订单信息',
  driver: '司机信息',
  area: '区域信息',
  financial: '财务信息',
};

const categoryColors: Record<string, string> = {
  order: 'border-neon-cyan/30 hover:border-neon-cyan/60',
  driver: 'border-neon-green/30 hover:border-neon-green/60',
  area: 'border-neon-purple/30 hover:border-neon-purple/60',
  financial: 'border-neon-orange/30 hover:border-neon-orange/60',
};

const categoryBadgeColors: Record<string, string> = {
  order: 'bg-neon-cyan/20 text-neon-cyan',
  driver: 'bg-neon-green/20 text-neon-green',
  area: 'bg-neon-purple/20 text-neon-purple',
  financial: 'bg-neon-orange/20 text-neon-orange',
};

export const CustomReportModal: React.FC<CustomReportModalProps> = ({
  isOpen,
  onClose,
  currentFilter,
}) => {
  const {
    reportFields,
    customReportData,
    loading,
    fetchReportFields,
    fetchCustomReportPreview,
    exportCustomReport,
  } = useDataStore();

  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [format, setFormat] = useState<'csv' | 'json' | 'excel'>('csv');
  const [fileName, setFileName] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchReportFields();
    }
  }, [isOpen, fetchReportFields]);

  useEffect(() => {
    if (reportFields.length > 0 && selectedFields.length === 0) {
      const defaultSelected = reportFields.filter(f => f.selected).map(f => f.key);
      setSelectedFields(defaultSelected);
    }
  }, [reportFields, selectedFields.length]);

  const categories = ['all', 'order', 'driver', 'area', 'financial'];

  const filteredFields = activeCategory === 'all'
    ? reportFields
    : reportFields.filter(f => f.category === activeCategory);

  const handleFieldToggle = (fieldKey: string) => {
    setSelectedFields(prev =>
      prev.includes(fieldKey)
        ? prev.filter(k => k !== fieldKey)
        : [...prev, fieldKey]
    );
  };

  const handleSelectAll = () => {
    const categoryFields = filteredFields.map(f => f.key);
    const allSelected = categoryFields.every(k => selectedFields.includes(k));
    
    if (allSelected) {
      setSelectedFields(prev => prev.filter(k => !categoryFields.includes(k)));
    } else {
      setSelectedFields(prev => [...new Set([...prev, ...categoryFields])]);
    }
  };

  const handlePreview = () => {
    if (selectedFields.length === 0) return;
    
    const request: CustomReportRequest = {
      fields: selectedFields,
      filter: currentFilter,
      format: 'json',
    };
    fetchCustomReportPreview(request);
    setShowPreview(true);
  };

  const handleExport = async () => {
    if (selectedFields.length === 0) return;
    
    setExporting(true);
    try {
      const request: CustomReportRequest = {
        fields: selectedFields,
        filter: currentFilter,
        format,
        fileName: fileName || undefined,
      };
      
      const blob = await exportCustomReport(request);
      if (blob) {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const exportFileName = fileName || `定制报表_${new Date().toISOString().split('T')[0]}`;
        const extension = format === 'excel' ? 'xls' : format;
        a.download = `${exportFileName}.${extension}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setExporting(false);
    }
  };

  const selectAllInCategory = filteredFields.length > 0 && filteredFields.every(f => selectedFields.includes(f.key));

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-dark-card border border-dark-border rounded-2xl shadow-2xl overflow-hidden animate-fade-in">
        <div className="flex items-center justify-between p-6 border-b border-dark-border">
          <div className="flex items-center gap-3">
            <Settings className="w-6 h-6 text-neon-cyan" />
            <h2 className="text-xl font-bold text-white">定制化报表导出</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-dark-bg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          <div className="mb-6">
            <label className="block text-sm text-gray-400 mb-2">
              <FileText size={14} className="inline mr-1" />
              报表文件名 (可选)
            </label>
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="请输入报表文件名"
              className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-lg text-white placeholder-gray-500 focus:border-neon-cyan/50 focus:outline-none transition-colors"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm text-gray-400 mb-2">
              <Download size={14} className="inline mr-1" />
              导出格式
            </label>
            <div className="flex gap-3">
              {[
                { value: 'csv', label: 'CSV', desc: '逗号分隔，兼容Excel' },
                { value: 'json', label: 'JSON', desc: '结构化数据格式' },
                { value: 'excel', label: 'Excel', desc: '可直接打开的表格' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setFormat(opt.value as any)}
                  className={cn(
                    'flex-1 p-4 rounded-xl border-2 transition-all duration-300 text-left',
                    format === opt.value
                      ? 'border-neon-cyan bg-neon-cyan/10'
                      : 'border-dark-border bg-dark-bg hover:border-neon-cyan/30'
                  )}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Check
                      size={16}
                      className={cn(
                        'transition-opacity',
                        format === opt.value ? 'opacity-100 text-neon-cyan' : 'opacity-0'
                      )}
                    />
                    <span className={cn(
                      'font-bold',
                      format === opt.value ? 'text-neon-cyan' : 'text-white'
                    )}>
                      {opt.label}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 pl-6">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm text-gray-400">选择报表字段</label>
              <span className="text-sm text-neon-cyan">
                已选择 {selectedFields.length} 个字段
              </span>
            </div>

            <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    'px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all',
                    activeCategory === cat
                      ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50'
                      : 'bg-dark-bg text-gray-400 hover:text-white border border-transparent'
                  )}
                >
                  {cat === 'all' ? '全部字段' : categoryLabels[cat]}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between mb-3 px-1">
              <span className="text-sm text-gray-500">
                {activeCategory === 'all' ? '全部' : categoryLabels[activeCategory]} 共 {filteredFields.length} 个字段
              </span>
              <button
                onClick={handleSelectAll}
                className="text-sm text-neon-cyan hover:underline"
              >
                {selectAllInCategory ? '取消全选' : '全选'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredFields.map((field: ReportField) => (
                <button
                  key={field.key}
                  onClick={() => handleFieldToggle(field.key)}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-xl border-2 transition-all duration-300 text-left',
                    categoryColors[field.category],
                    selectedFields.includes(field.key)
                      ? 'bg-neon-cyan/10 border-neon-cyan'
                      : 'bg-dark-bg'
                  )}
                >
                  <div className={cn(
                    'w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-colors',
                    selectedFields.includes(field.key)
                      ? 'bg-neon-cyan border-neon-cyan'
                      : 'border-gray-500'
                  )}>
                    {selectedFields.includes(field.key) && (
                      <Check size={12} className="text-dark-bg" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white truncate">
                      {field.label}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        'text-xs px-1.5 py-0.5 rounded',
                        categoryBadgeColors[field.category]
                      )}>
                        {categoryLabels[field.category]}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {selectedFields.length === 0 && (
              <div className="mt-4 p-4 rounded-xl bg-neon-red/10 border border-neon-red/30 flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-neon-red flex-shrink-0" />
                <span className="text-sm text-neon-red">请至少选择一个字段</span>
              </div>
            )}
          </div>

          {showPreview && customReportData && (
            <div className="mb-6">
              <label className="block text-sm text-gray-400 mb-3">数据预览 (前10条)</label>
              <div className="bg-dark-bg rounded-xl border border-dark-border overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-dark-card/50">
                      <tr>
                        {customReportData.fields.map((field: ReportField) => (
                          <th
                            key={field.key}
                            className="px-4 py-3 text-left font-medium text-gray-400 whitespace-nowrap"
                          >
                            {field.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {customReportData.formattedData.slice(0, 10).map((row: Record<string, string>, idx: number) => (
                        <tr key={idx} className="border-t border-dark-border/50 hover:bg-dark-card/30">
                          {customReportData.fields.map((field: ReportField) => (
                            <td key={field.key} className="px-4 py-3 text-white whitespace-nowrap">
                              {row[field.key]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-4 py-2 bg-dark-card/30 text-xs text-gray-400">
                  共 {customReportData.totalRecords} 条记录，仅显示前10条
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between p-6 border-t border-dark-border bg-dark-card/50">
          <div className="text-sm text-gray-400">
            {selectedFields.length > 0 && (
              <span>
                共 <span className="text-neon-cyan font-bold">{customReportData?.totalRecords || '...'}</span> 条数据
              </span>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={handlePreview}
              disabled={selectedFields.length === 0 || loading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-dark-bg border border-dark-border text-white hover:border-neon-cyan/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Eye size={18} />
              预览数据
            </button>
            <button
              onClick={handleExport}
              disabled={selectedFields.length === 0 || exporting || loading}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-gradient-to-r from-neon-cyan to-neon-cyan/80 text-dark-bg font-bold hover:shadow-lg hover:shadow-neon-cyan/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <Download size={18} className={cn(exporting && 'animate-spin')} />
              {exporting ? '导出中...' : '导出报表'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
