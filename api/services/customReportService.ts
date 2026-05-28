import type { ReportField, QueryFilter, Order, Driver, AreaData, CustomReportRequest } from '../../shared/types';
import { getCleanedDataset } from './dataCleaning';
import { calculateAreaData, calculateDriverRanking } from './metricsCalculation';

export const getAvailableFields = (): ReportField[] => {
  const fields: ReportField[] = [
    { key: 'orderId', label: '订单ID', type: 'string', category: 'order', selected: true },
    { key: 'createdAt', label: '下单时间', type: 'datetime', category: 'order', selected: true },
    { key: 'pickupArea', label: '出发区域', type: 'string', category: 'order', selected: true },
    { key: 'dropoffArea', label: '到达区域', type: 'string', category: 'order', selected: true },
    { key: 'distance', label: '行驶里程(km)', type: 'number', category: 'order', selected: true },
    { key: 'fare', label: '订单金额(元)', type: 'currency', category: 'financial', selected: true },
    { key: 'status', label: '订单状态', type: 'string', category: 'order', selected: true },
    { key: 'cancelReason', label: '取消原因', type: 'string', category: 'order', selected: false },
    { key: 'cancelCategory', label: '取消分类', type: 'string', category: 'order', selected: false },
    { key: 'pickupWaitTime', label: '等待时长(分钟)', type: 'number', category: 'order', selected: false },
    { key: 'rideDuration', label: '行程时长(分钟)', type: 'number', category: 'order', selected: false },
    { key: 'driverId', label: '司机ID', type: 'string', category: 'driver', selected: false },
    { key: 'driverName', label: '司机姓名', type: 'string', category: 'driver', selected: true },
    { key: 'driverLevel', label: '司机等级', type: 'string', category: 'driver', selected: false },
    { key: 'driverRating', label: '司机评分', type: 'number', category: 'driver', selected: false },
    { key: 'vehicleType', label: '车辆类型', type: 'string', category: 'driver', selected: false },
    { key: 'areaName', label: '区域名称', type: 'string', category: 'area', selected: false },
    { key: 'areaOrders', label: '区域订单量', type: 'number', category: 'area', selected: false },
    { key: 'availableDrivers', label: '可用司机数', type: 'number', category: 'area', selected: false },
    { key: 'capacityGap', label: '运力缺口', type: 'number', category: 'area', selected: false },
    { key: 'avgOrderValue', label: '客单价(元)', type: 'currency', category: 'financial', selected: false },
    { key: 'totalRevenue', label: '总营收(元)', type: 'currency', category: 'financial', selected: false },
    { key: 'completionRate', label: '完单率(%)', type: 'percentage', category: 'order', selected: false },
    { key: 'acceptanceRate', label: '接单率(%)', type: 'percentage', category: 'driver', selected: false },
  ];

  return fields;
};

const formatValue = (value: any, type: ReportField['type']): string => {
  if (value === null || value === undefined) return '';

  switch (type) {
    case 'currency':
      return `¥${Number(value).toFixed(2)}`;
    case 'percentage':
      return `${Number(value).toFixed(1)}%`;
    case 'number':
      return Number(value).toFixed(2);
    case 'datetime':
      return new Date(value).toLocaleString('zh-CN');
    case 'date':
      return new Date(value).toLocaleDateString('zh-CN');
    case 'time':
      return new Date(value).toLocaleTimeString('zh-CN');
    default:
      return String(value);
  }
};

export const generateCustomReport = (request: CustomReportRequest) => {
  const { fields: requestedFields, filter } = request;
  const { orders, drivers, reviews } = getCleanedDataset(filter);
  const areas = calculateAreaData(filter);
  const driverRanking = calculateDriverRanking(100, filter);

  const allFields = getAvailableFields();
  const selectedFields = allFields.filter(f => requestedFields.includes(f.key));

  const driverMap = new Map(drivers.map(d => [d.driverId, d]));
  const areaMap = new Map(areas.map(a => [a.areaId, a]));
  const reviewMap = new Map(reviews.map(r => [r.orderId, r]));

  const rows: Record<string, any>[] = [];

  orders.forEach(order => {
    const driver = driverMap.get(order.driverId);
    const area = areaMap.get(order.startArea);
    const driverRank = driverRanking.find(d => d.driverId === order.driverId);

    const acceptedTime = new Date(order.acceptedAt).getTime();
    const pickupTime = new Date(order.pickupAt).getTime();
    const completedTime = new Date(order.completedAt).getTime();

    const row: Record<string, any> = {
      orderId: order.orderId,
      createdAt: order.createdAt,
      pickupArea: order.pickupArea,
      dropoffArea: order.dropoffArea,
      distance: order.distance,
      fare: order.fare,
      status: order.status === 'completed' ? '已完成' : order.status === 'cancelled' ? '已取消' : '进行中',
      cancelReason: order.cancelReason || '',
      cancelCategory: order.cancelCategory ? getCategoryLabel(order.cancelCategory) : '',
      pickupWaitTime: Math.max(0, Math.round((pickupTime - acceptedTime) / 60000)),
      rideDuration: order.status === 'completed' ? Math.round((completedTime - pickupTime) / 60000) : 0,
      driverId: order.driverId,
      driverName: driver?.name || '未知',
      driverLevel: driver ? `Lv.${driver.level}` : '未知',
      driverRating: driver?.rating || 0,
      vehicleType: driver?.vehicleType || '未知',
      areaName: area?.areaName || '未知',
      areaOrders: area?.orders || 0,
      availableDrivers: area?.availableDrivers || 0,
      capacityGap: area?.capacityGap || 0,
      avgOrderValue: order.distance > 0 ? (order.fare / order.distance).toFixed(2) : '0',
      totalRevenue: order.fare,
      completionRate: driverRank?.acceptanceRate || 0,
      acceptanceRate: driverRank?.acceptanceRate || 0,
    };

    rows.push(row);
  });

  const formattedRows = rows.map(row => {
    const formatted: Record<string, string> = {};
    selectedFields.forEach(field => {
      formatted[field.key] = formatValue(row[field.key], field.type);
    });
    return formatted;
  });

  return {
    fields: selectedFields,
    totalRecords: rows.length,
    data: rows,
    formattedData: formattedRows,
    summary: calculateSummary(rows, selectedFields),
  };
};

const getCategoryLabel = (category: string): string => {
  const labels: Record<string, string> = {
    passenger: '乘客原因',
    driver: '司机原因',
    system: '系统原因',
    other: '其他原因',
  };
  return labels[category] || category;
};

const calculateSummary = (rows: Record<string, any>[], fields: ReportField[]) => {
  const summary: Record<string, any> = {
    totalOrders: rows.length,
    completedOrders: rows.filter(r => r.status === '已完成').length,
    cancelledOrders: rows.filter(r => r.status === '已取消').length,
  };

  const numericFields = fields.filter(f => 
    f.type === 'number' || f.type === 'currency'
  );

  numericFields.forEach(field => {
    const values = rows
      .map(r => Number(r[field.key]))
      .filter(v => !isNaN(v));
    
    if (values.length > 0) {
      summary[`total_${field.key}`] = values.reduce((a, b) => a + b, 0);
      summary[`avg_${field.key}`] = values.reduce((a, b) => a + b, 0) / values.length;
      summary[`max_${field.key}`] = Math.max(...values);
      summary[`min_${field.key}`] = Math.min(...values);
    }
  });

  return summary;
};

export const exportCustomReport = (
  request: CustomReportRequest,
  format: 'csv' | 'json' | 'excel'
): { content: string; mimeType: string; fileName: string } => {
  const report = generateCustomReport(request);
  const fileName = request.fileName || `定制报表_${new Date().toISOString().split('T')[0]}`;

  if (format === 'json') {
    return {
      content: JSON.stringify(report, null, 2),
      mimeType: 'application/json',
      fileName: `${fileName}.json`,
    };
  }

  if (format === 'csv') {
    const headers = report.fields.map(f => f.label).join(',');
    const rows = report.formattedData.map(row => 
      report.fields.map(f => `"${row[f.key]}"`).join(',')
    );
    const csv = [headers, ...rows].join('\n');
    
    const BOM = '\uFEFF';
    return {
      content: BOM + csv,
      mimeType: 'text/csv;charset=utf-8',
      fileName: `${fileName}.csv`,
    };
  }

  const headers = report.fields.map(f => f.label).join('\t');
  const rows = report.formattedData.map(row => 
    report.fields.map(f => row[f.key]).join('\t')
  );
  const tsv = [headers, ...rows].join('\n');

  return {
    content: tsv,
    mimeType: 'application/vnd.ms-excel;charset=utf-8',
    fileName: `${fileName}.xls`,
  };
};
