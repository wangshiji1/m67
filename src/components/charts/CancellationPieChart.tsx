import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import type { CancellationReason } from '../../../shared/types';

interface CancellationPieChartProps {
  data: CancellationReason[];
  height?: number;
}

export const CancellationPieChart: React.FC<CancellationPieChartProps> = ({ data, height = 350 }) => {
  const option = useMemo(() => {
    const colorMap: Record<string, string> = {
      passenger: '#FF6B35',
      driver: '#00D4FF',
      system: '#FF4560',
      other: '#6B7280',
    };

    const sortedData = [...data].sort((a, b) => b.count - a.count);
    const totalCount = sortedData.reduce((sum, d) => sum + d.count, 0);

    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(15, 30, 56, 0.95)',
        borderColor: '#1E3A5F',
        borderWidth: 1,
        textStyle: { color: '#fff' },
        formatter: (params: any) => {
          const item = sortedData.find(d => d.reason === params.name);
          const categoryLabels: Record<string, string> = {
            passenger: '👤 乘客原因',
            driver: '🚗 司机原因',
            system: '⚙️ 系统原因',
            other: '📦 其他原因',
          };
          const trend = item?.trend || 0;
          const trendText = trend > 0 ? `+${trend}%` : `${trend}%`;
          const trendColor = trend > 0 ? '#FF4560' : trend < 0 ? '#00E396' : '#6B7280';
          return `
            <div style="padding: 8px;">
              <div style="font-weight: bold; margin-bottom: 8px;">${params.name}</div>
              <div style="margin-bottom: 4px;">
                ${categoryLabels[item?.category || 'other']}
              </div>
              <div style="margin-bottom: 4px;">
                数量: <span style="font-weight: bold;">${params.value}</span>
              </div>
              <div style="margin-bottom: 4px;">
                占比: <span style="font-weight: bold;">${params.percent}%</span>
              </div>
              <div>
                趋势: <span style="color: ${trendColor}; font-weight: bold;">${trendText}</span>
              </div>
            </div>
          `;
        },
      },
      legend: {
        orient: 'vertical',
        right: '5%',
        top: 'center',
        textStyle: { color: '#9CA3AF', fontSize: 12 },
        itemWidth: 12,
        itemHeight: 12,
        itemGap: 10,
        formatter: (name: string) => {
          const item = sortedData.find(d => d.reason === name);
          if (!item) return name;
          const percent = item.percentage.toFixed(1);
          return `${name}  ${percent}%`;
        },
      },
      series: [
        {
          name: '取消原因',
          type: 'pie',
          radius: ['45%', '70%'],
          center: ['35%', '50%'],
          avoidLabelOverlap: true,
          itemStyle: {
            borderRadius: 8,
            borderColor: '#0F1E38',
            borderWidth: 2,
          },
          label: {
            show: false,
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 14,
              fontWeight: 'bold',
              color: '#fff',
            },
            itemStyle: {
              shadowBlur: 20,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 212, 255, 0.5)',
            },
          },
          labelLine: {
            show: false,
          },
          data: sortedData.map((item) => ({
            value: item.count,
            name: item.reason,
            itemStyle: {
              color: {
                type: 'radial',
                x: 0.5,
                y: 0.5,
                r: 0.5,
                colorStops: [
                  { offset: 0, color: colorMap[item.category] },
                  { offset: 1, color: colorMap[item.category] + '80' },
                ],
              },
            },
          })),
        },
      ],
      graphic: [
        {
          type: 'text',
          left: '35%',
          top: '42%',
          style: {
            text: '取消总数',
            fill: '#9CA3AF',
            fontSize: 12,
            textAlign: 'center',
          },
        },
        {
          type: 'text',
          left: '35%',
          top: '52%',
          style: {
            text: totalCount.toString(),
            fill: '#fff',
            fontSize: 28,
            fontWeight: 'bold',
            textAlign: 'center',
          },
        },
      ],
    };
  }, [data]);

  return (
    <ReactECharts
      option={option}
      style={{ height }}
      opts={{ renderer: 'canvas' }}
    />
  );
};
