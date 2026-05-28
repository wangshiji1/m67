import React, { useEffect, useState, useMemo } from 'react';
import { Search, Download, Filter, Calendar, MapPin, Users, Star, Clock, ArrowUpDown, ChevronDown, FileText, BarChart3, PieChart, Settings, XCircle, TrendingUp, TrendingDown } from 'lucide-react';
import { useDataStore } from '../store/useDataStore';
import { api } from '../services/api';
import { AreaData, DriverData, Order, QueryFilter, CancellationReason } from '../../shared/types';
import { ReviewPieChart } from '../components/charts/ReviewPieChart';
import { CancellationPieChart } from '../components/charts/CancellationPieChart';
import { CustomReportModal } from '../components/CustomReportModal';
import { cn } from '../lib/utils';

const timeRanges = [
  { label: '今日', value: 'today' },
  { label: '昨日', value: 'yesterday' },
  { label: '近7天', value: 'week' },
  { label: '近30天', value: 'month' },
];

const driverLevels = [
  { label: '全部等级', value: '' },
  { label: '黄金司机', value: 'gold' },
  { label: '银牌司机', value: 'silver' },
  { label: '普通司机', value: 'normal' },
];

const driverTagsList = [
  '新手司机', '老司机', '星级司机', '优质服务', '平稳驾驶', '熟悉路况', 
  '准时达人', '新能源', '舒适车型', '商务用车', '夜班司机', '早班司机', 
  '高峰活跃', '周末活跃', '区域熟手', '好评如潮', '零投诉', '高完单率', 
  '快速响应', '礼让行人'
];

interface ReviewTag {
  tag: string;
  count: number;
  sentiment: 'positive' | 'neutral' | 'negative';
}

const Reports: React.FC = () => {
  const {
    reportData,
    areaData,
    driverRanking,
    reviewTags,
    cancellationAnalysis,
    loading,
    fetchAllReportData,
  } = useDataStore();

  const [filters, setFilters] = useState<QueryFilter>({
    timeRange: 'today',
    areaId: '',
    driverLevel: '',
    minRating: 0,
    driverTags: [],
  });

  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const [orders, setOrders] = useState<Order[]>([]);
  const [orderPage, setOrderPage] = useState(1);
  const [orderPageSize] = useState(10);
  const [showAreaFilter, setShowAreaFilter] = useState(false);
  const [sortField, setSortField] = useState<string>('orders');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [exporting, setExporting] = useState(false);
  const [showCustomReportModal, setShowCustomReportModal] = useState(false);

  useEffect(() => {
    fetchAllReportData(filters);
    fetchOrders();
  }, [filters, fetchAllReportData, orderPage, orderPageSize]);

  const fetchOrders = async () => {
    try {
      const queryParams: Record<string, string> = {
        page: orderPage.toString(),
        pageSize: orderPageSize.toString(),
      };
      if (filters.areaId) queryParams.areaId = filters.areaId;
      if (filters.timeRange && typeof filters.timeRange === 'string') {
        queryParams.timeRange = filters.timeRange;
      }
      const params = new URLSearchParams(queryParams);
      const data = await api.get(`/api/orders?${params}`);
      setOrders(data.orders || []);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    }
  };

  const handleFilterChange = (key: keyof QueryFilter, value: string | number | string[]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setOrderPage(1);
  };

  const handleTagToggle = (tag: string) => {
    const newTags = selectedTags.includes(tag)
      ? selectedTags.filter(t => t !== tag)
      : [...selectedTags, tag];
    setSelectedTags(newTags);
    handleFilterChange('driverTags', newTags.length > 0 ? newTags : []);
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const handleExport = async (format: 'csv' | 'json') => {
    setExporting(true);
    try {
      const queryParams: Record<string, string> = { format };
      if (filters.timeRange && typeof filters.timeRange === 'string') {
        queryParams.timeRange = filters.timeRange;
      }
      if (filters.areaId) queryParams.areaId = filters.areaId;
      const params = new URLSearchParams(queryParams);
      const blob = await api.getBlob(`/api/reports/export?${params}`);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `网约车数据报表_${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setExporting(false);
    }
  };

  const sortedAreaData = useMemo(() => {
    return [...areaData].sort((a: AreaData, b: AreaData) => {
      const aVal = a[sortField as keyof AreaData] as number;
      const bVal = b[sortField as keyof AreaData] as number;
      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
    });
  }, [areaData, sortField, sortOrder]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-neon-green bg-neon-green/10';
      case 'cancelled': return 'text-neon-red bg-neon-red/10';
      case 'processing': return 'text-neon-cyan bg-neon-cyan/10';
      default: return 'text-gray-400 bg-dark-border';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return '已完成';
      case 'cancelled': return '已取消';
      case 'processing': return '进行中';
      default: return status;
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display text-white mb-2">
            多维查询报表
          </h1>
          <p className="text-gray-400">
            多维度交叉分析，支持时段、区域、司机等条件筛选
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-dark-card rounded-lg p-1 border border-dark-border">
            <button
              onClick={() => handleExport('csv')}
              disabled={exporting}
              className="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium text-gray-400 hover:text-white hover:bg-dark-bg transition-all disabled:opacity-50"
            >
              <FileText size={16} />
              导出 CSV
            </button>
            <button
              onClick={() => handleExport('json')}
              disabled={exporting}
              className="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium text-gray-400 hover:text-white hover:bg-dark-bg transition-all disabled:opacity-50"
            >
              <Download size={16} />
              导出 JSON
            </button>
          </div>
          <button
            onClick={() => setShowCustomReportModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-neon-cyan to-neon-cyan/80 text-dark-bg font-bold rounded-lg hover:shadow-lg hover:shadow-neon-cyan/30 transition-all"
          >
            <Settings size={16} />
            定制化报表
          </button>
        </div>
      </div>

      <div className="bg-glass border border-dark-border rounded-2xl p-6 mb-6 animate-slide-in-up" style={{ opacity: 0 }}>
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-neon-cyan" />
          <h2 className="text-lg font-bold text-white">筛选条件</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2 flex items-center gap-2">
              <Calendar size={14} />
              时间范围
            </label>
            <div className="flex flex-wrap gap-2">
              {timeRanges.map((range) => (
                <button
                  key={range.value}
                  onClick={() => handleFilterChange('timeRange', range.value)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                    filters.timeRange === range.value as any
                      ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50'
                      : 'bg-dark-card text-gray-400 hover:text-white border border-transparent'
                  )}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2 flex items-center gap-2">
              <MapPin size={14} />
              选择区域
            </label>
            <div className="relative">
              <button
                onClick={() => setShowAreaFilter(!showAreaFilter)}
                className="w-full flex items-center justify-between px-4 py-2 bg-dark-card border border-dark-border rounded-lg text-white hover:border-neon-cyan/50 transition-colors"
              >
                <span>
                  {filters.areaId
                    ? areaData.find((a: AreaData) => a.areaId === filters.areaId)?.areaName || '全部区域'
                    : '全部区域'}
                </span>
                <ChevronDown size={16} className={cn('transition-transform', showAreaFilter && 'rotate-180')} />
              </button>
              {showAreaFilter && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-dark-card border border-dark-border rounded-lg shadow-xl z-50 max-h-60 overflow-y-auto scrollbar-dark">
                  <button
                    onClick={() => {
                      handleFilterChange('areaId', '');
                      setShowAreaFilter(false);
                    }}
                    className={cn(
                      'w-full text-left px-4 py-2 text-sm hover:bg-dark-bg transition-colors',
                      !filters.areaId ? 'text-neon-cyan' : 'text-white'
                    )}
                  >
                    全部区域
                  </button>
                  {areaData.map((area: AreaData) => (
                    <button
                      key={area.areaId}
                      onClick={() => {
                        handleFilterChange('areaId', area.areaId);
                        setShowAreaFilter(false);
                      }}
                      className={cn(
                        'w-full text-left px-4 py-2 text-sm hover:bg-dark-bg transition-colors',
                        filters.areaId === area.areaId ? 'text-neon-cyan' : 'text-white'
                      )}
                    >
                      {area.areaName}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2 flex items-center gap-2">
              <Users size={14} />
              司机等级
            </label>
            <select
              value={filters.driverLevel}
              onChange={(e) => handleFilterChange('driverLevel', e.target.value)}
              className="w-full px-4 py-2 bg-dark-card border border-dark-border rounded-lg text-white hover:border-neon-cyan/50 transition-colors appearance-none cursor-pointer"
            >
              {driverLevels.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-2 flex items-center gap-2">
              <Star size={14} />
              最低评分: {filters.minRating}
            </label>
            <input
              type="range"
              min="0"
              max="5"
              step="0.5"
              value={filters.minRating}
              onChange={(e) => handleFilterChange('minRating', parseFloat(e.target.value))}
              className="w-full h-2 bg-dark-border rounded-lg appearance-none cursor-pointer accent-neon-cyan"
            />
          </div>

          <div className="lg:col-span-1 md:col-span-2">
            <label className="block text-sm text-gray-400 mb-2 flex items-center gap-2">
              <Users size={14} />
              司机标签 (可多选)
            </label>
            <div className="flex flex-wrap gap-2 max-h-[80px] overflow-y-auto scrollbar-dark">
              {driverTagsList.map((tag) => (
                <button
                  key={tag}
                  onClick={() => handleTagToggle(tag)}
                  className={cn(
                    'px-2 py-1 rounded-md text-xs font-medium transition-all',
                    selectedTags.includes(tag)
                      ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50'
                      : 'bg-dark-card text-gray-400 hover:text-white border border-transparent hover:border-dark-border'
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>
            {selectedTags.length > 0 && (
              <button
                onClick={() => {
                  setSelectedTags([]);
                  handleFilterChange('driverTags', []);
                }}
                className="mt-2 text-xs text-neon-cyan hover:underline"
              >
                清除已选标签
              </button>
            )}
          </div>
        </div>
      </div>

      {reportData && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-glass border border-dark-border rounded-xl p-5 animate-slide-in-up" style={{ opacity: 0, animationDelay: '50ms' }}>
            <div className="text-sm text-gray-400 mb-2">订单总数</div>
            <div className="text-2xl font-bold font-mono text-neon-cyan">{reportData.totalOrders.toLocaleString()}</div>
          </div>
          <div className="bg-glass border border-dark-border rounded-xl p-5 animate-slide-in-up" style={{ opacity: 0, animationDelay: '100ms' }}>
            <div className="text-sm text-gray-400 mb-2">总营收</div>
            <div className="text-2xl font-bold font-mono text-neon-green">¥{reportData.totalRevenue.toLocaleString()}</div>
          </div>
          <div className="bg-glass border border-dark-border rounded-xl p-5 animate-slide-in-up" style={{ opacity: 0, animationDelay: '150ms' }}>
            <div className="text-sm text-gray-400 mb-2">平均单价</div>
            <div className="text-2xl font-bold font-mono text-neon-orange">¥{reportData.avgFare.toFixed(1)}</div>
          </div>
          <div className="bg-glass border border-dark-border rounded-xl p-5 animate-slide-in-up" style={{ opacity: 0, animationDelay: '200ms' }}>
            <div className="text-sm text-gray-400 mb-2">平均行驶里程</div>
            <div className="text-2xl font-bold font-mono text-neon-purple">{reportData.avgDistance.toFixed(1)} km</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-glass border border-dark-border rounded-2xl p-6 animate-slide-in-up" style={{ opacity: 0, animationDelay: '250ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-neon-cyan" />
              区域数据详情
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-border">
                  {[
                    { key: 'areaName', label: '区域' },
                    { key: 'orders', label: '订单量' },
                    { key: 'availableDrivers', label: '可用司机' },
                    { key: 'capacityGap', label: '运力缺口' },
                    { key: 'avgWaitTime', label: '平均等待(分)' },
                    { key: 'avgFare', label: '平均单价(¥)' },
                  ].map((col) => (
                    <th
                      key={col.key}
                      onClick={() => handleSort(col.key)}
                      className="px-4 py-3 text-left text-sm font-medium text-gray-400 cursor-pointer hover:text-white transition-colors"
                    >
                      <div className="flex items-center gap-1">
                        {col.label}
                        <ArrowUpDown size={14} className={cn(
                          'transition-opacity',
                          sortField === col.key ? 'opacity-100 text-neon-cyan' : 'opacity-30'
                        )} />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sortedAreaData.slice(0, 8).map((area: AreaData, index: number) => (
                  <tr key={area.areaId} className="border-b border-dark-border/50 hover:bg-dark-card/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold',
                          index < 3 ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-dark-border text-gray-400'
                        )}>
                          {index + 1}
                        </span>
                        <span className="text-white font-medium">{area.areaName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-neon-cyan font-mono">{area.orders}</td>
                    <td className="px-4 py-3 text-neon-green font-mono">{area.availableDrivers}</td>
                    <td className="px-4 py-3">
                      <span className={cn(
                        'font-mono',
                        area.capacityGap > 5 ? 'text-neon-red' : area.capacityGap > 0 ? 'text-neon-orange' : 'text-neon-green'
                      )}>
                        {area.capacityGap}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-300 font-mono">{area.avgWaitTime.toFixed(1)}</td>
                    <td className="px-4 py-3 text-neon-orange font-mono">{area.avgFare.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-glass border border-dark-border rounded-2xl p-6 animate-slide-in-up" style={{ opacity: 0, animationDelay: '300ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Star className="w-5 h-5 text-neon-yellow" />
              评价标签分布
            </h2>
          </div>
          {reviewTags && reviewTags.length > 0 && (
            <ReviewPieChart
              data={reviewTags as unknown as ReviewTag[]}
              height={300}
            />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-glass border border-dark-border rounded-2xl p-6 animate-slide-in-up" style={{ opacity: 0, animationDelay: '350ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <XCircle className="w-5 h-5 text-neon-red" />
              订单取消原因分析
            </h2>
            {cancellationAnalysis?.totalCancellations !== undefined && (
              <div className="text-sm text-gray-400">
                共 <span className="text-neon-red font-bold">{cancellationAnalysis.totalCancellations}</span> 单取消
              </div>
            )}
          </div>
          {cancellationAnalysis?.reasons && cancellationAnalysis.reasons.length > 0 && (
            <CancellationPieChart
              data={cancellationAnalysis.reasons as CancellationReason[]}
              height={320}
            />
          )}
        </div>

        <div className="bg-glass border border-dark-border rounded-2xl p-6 animate-slide-in-up" style={{ opacity: 0, animationDelay: '400ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <PieChart className="w-5 h-5 text-neon-purple" />
              取消分类统计
            </h2>
          </div>
          {cancellationAnalysis?.byCategory && (
            <div className="space-y-4">
              {Object.entries(cancellationAnalysis.byCategory).map(([category, data]: [string, any]) => {
                const categoryLabels: Record<string, string> = {
                  passenger: '乘客原因',
                  driver: '司机原因',
                  system: '系统原因',
                  other: '其他原因',
                };
                const categoryColors: Record<string, string> = {
                  passenger: 'bg-neon-orange',
                  driver: 'bg-neon-cyan',
                  system: 'bg-neon-red',
                  other: 'bg-gray-500',
                };
                return (
                  <div key={category} className="p-4 rounded-xl bg-dark-card/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-white">{categoryLabels[category]}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold font-mono text-white">{data.count}</span>
                        <span className="text-xs text-gray-400">({data.percentage}%)</span>
                      </div>
                    </div>
                    <div className="w-full bg-dark-border rounded-full h-2">
                      <div
                        className={cn('h-2 rounded-full transition-all duration-500', categoryColors[category])}
                        style={{ width: `${data.percentage}%` }}
                      />
                    </div>
                    {data.trend !== undefined && (
                      <div className="flex items-center gap-1 mt-2">
                        {data.trend > 0 ? (
                          <TrendingUp className="w-3 h-3 text-neon-red" />
                        ) : (
                          <TrendingDown className="w-3 h-3 text-neon-green" />
                        )}
                        <span className={cn(
                          'text-xs font-medium',
                          data.trend > 0 ? 'text-neon-red' : 'text-neon-green'
                        )}>
                          {data.trend > 0 ? '+' : ''}{data.trend}% 较昨日
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {cancellationAnalysis?.peakHours && cancellationAnalysis.peakHours.length > 0 && (
            <div className="mt-4 p-4 rounded-xl bg-neon-red/10 border border-neon-red/20">
              <div className="text-sm font-medium text-neon-red mb-2">⚠️ 取消高峰时段</div>
              <div className="flex flex-wrap gap-2">
                {cancellationAnalysis.peakHours.map((hour: number, idx: number) => (
                  <span key={idx} className="px-2 py-1 rounded bg-neon-red/20 text-neon-red text-xs">
                    {hour}:00
                  </span>
                ))}
              </div>
            </div>
          )}

          {cancellationAnalysis?.suggestions && cancellationAnalysis.suggestions.length > 0 && (
            <div className="mt-4">
              <div className="text-sm font-medium text-white mb-2">优化建议</div>
              <div className="space-y-2">
                {cancellationAnalysis.suggestions.slice(0, 3).map((suggestion: string, idx: number) => (
                  <div key={idx} className="text-xs text-gray-400 flex items-start gap-2">
                    <span className="text-neon-cyan">•</span>
                    <span>{suggestion}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-glass border border-dark-border rounded-2xl p-6 animate-slide-in-up" style={{ opacity: 0, animationDelay: '450ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-neon-green" />
              运力效率分析
            </h2>
          </div>
          <div className="space-y-4">
            {driverRanking.slice(0, 5).map((driver: DriverData, index: number) => (
              <div key={driver.driverId} className="p-4 rounded-xl bg-dark-card/50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold',
                      index === 0 ? 'bg-neon-yellow/20 text-neon-yellow' :
                      index === 1 ? 'bg-gray-300/20 text-gray-300' :
                      index === 2 ? 'bg-neon-orange/20 text-neon-orange' :
                      'bg-dark-border text-gray-400'
                    )}>
                      {index + 1}
                    </span>
                    <div>
                      <div className="text-white font-medium">{driver.driverName}</div>
                      <div className="text-xs text-gray-400">Lv.{driver.level} · {driver.vehicleType}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-neon-cyan font-bold font-mono">{driver.ordersCompleted} 单</div>
                    <div className="text-xs text-gray-400">
                      效率: <span className="text-neon-green">{driver.efficiencyScore}%</span>
                    </div>
                  </div>
                </div>
                <div className="w-full bg-dark-border rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-neon-cyan to-neon-green h-2 rounded-full transition-all duration-500"
                    style={{ width: `${driver.efficiencyScore}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-glass border border-dark-border rounded-2xl p-6 animate-slide-in-up" style={{ opacity: 0, animationDelay: '500ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Search className="w-5 h-5 text-neon-purple" />
              实时订单查询
            </h2>
          </div>
          <div className="space-y-3 max-h-[400px] overflow-y-auto scrollbar-dark pr-2">
            {orders.map((order: Order) => (
              <div key={order.orderId} className="p-4 rounded-xl bg-dark-card/50 hover:bg-dark-card transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-mono text-neon-cyan">#{order.orderId.slice(-8)}</div>
                  <span className={cn(
                    'px-2 py-0.5 rounded text-xs font-medium',
                    getStatusColor(order.status)
                  )}>
                    {getStatusText(order.status)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-1 text-gray-400">
                    <MapPin size={12} className="text-neon-cyan" />
                    <span className="truncate">{order.pickupArea}</span>
                  </div>
                  <div className="flex items-center gap-1 text-gray-400">
                    <MapPin size={12} className="text-neon-orange" />
                    <span className="truncate">{order.dropoffArea}</span>
                  </div>
                  <div className="flex items-center gap-1 text-gray-400">
                    <Clock size={12} />
                    <span>{formatDate(order.createdAt)}</span>
                  </div>
                  <div className="text-right text-neon-green font-medium">
                    ¥{order.fare.toFixed(1)}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-border">
            <div className="text-sm text-gray-400">
              第 {orderPage} 页，共 100+ 条
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setOrderPage((p) => Math.max(1, p - 1))}
                disabled={orderPage === 1}
                className="px-3 py-1 bg-dark-card border border-dark-border rounded text-sm text-gray-400 hover:text-white hover:border-neon-cyan/50 disabled:opacity-50 transition-colors"
              >
                上一页
              </button>
              <button
                onClick={() => setOrderPage((p) => p + 1)}
                className="px-3 py-1 bg-dark-card border border-dark-border rounded text-sm text-gray-400 hover:text-white hover:border-neon-cyan/50 transition-colors"
              >
                下一页
              </button>
            </div>
          </div>
        </div>
      </div>

      <CustomReportModal
        isOpen={showCustomReportModal}
        onClose={() => setShowCustomReportModal(false)}
        currentFilter={filters}
      />
    </div>
  );
};

export default Reports;
