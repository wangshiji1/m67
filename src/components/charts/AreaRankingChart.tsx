import React from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import type { AreaData } from '../../../shared/types';

interface AreaRankingChartProps {
  data: AreaData[];
  height?: number | string;
}

export const AreaRankingChart: React.FC<AreaRankingChartProps> = ({ data, height = 350 }) => {
  const topAreas = data.slice(0, 10);
  const maxOrders = Math.max(...topAreas.map(a => a.orders), 1);

  const option: EChartsOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
      backgroundColor: 'rgba(15, 30, 56, 0.95)',
      borderColor: 'rgba(0, 212, 255, 0.3)',
      textStyle: {
        color: '#E2E8F0',
      },
      formatter: (params: any) => {
        const item = params[0];
        const area = topAreas[item.dataIndex];
        return `
          <div style="padding: 8px;">
            <div style="font-weight: bold; margin-bottom: 8px; color: #00D4FF;">${area.areaName}</div>
            <div>订单量: <span style="color: #00D4FF;">${area.orders}</span></div>
            <div>可用司机: <span style="color: #00E396;">${area.availableDrivers}</span></div>
            <div>运力缺口: <span style="color: ${area.capacityGap > 0 ? '#FF6B35' : '#00E396'};">${area.capacityGap}</span></div>
            <div>平均评分: <span style="color: #FBBF24;">${area.avgRating}</span></div>
          </div>
        `;
      },
    },
    grid: {
      left: '3%',
      right: '8%',
      bottom: '3%',
      top: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'value',
      axisLine: {
        show: false,
      },
      axisTick: {
        show: false,
      },
      axisLabel: {
        color: '#94A3B8',
        fontSize: 11,
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(30, 58, 95, 0.3)',
        },
      },
    },
    yAxis: {
      type: 'category',
      data: topAreas.map(a => a.areaName).reverse(),
      axisLine: {
        show: false,
      },
      axisTick: {
        show: false,
      },
      axisLabel: {
        color: '#E2E8F0',
        fontSize: 12,
        formatter: (value: string) => {
          return value.length > 8 ? value.slice(0, 8) + '...' : value;
        },
      },
    },
    series: [
      {
        type: 'bar',
        data: topAreas.map(a => a.orders).reverse(),
        barWidth: '60%',
        itemStyle: {
          borderRadius: [0, 6, 6, 0],
          color: (params: any) => {
            const value = params.value;
            const percent = value / maxOrders;
            return {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 1,
              y2: 0,
              colorStops: [
                { offset: 0, color: percent > 0.8 ? '#FF6B35' : percent > 0.5 ? '#00D4FF' : '#00E396' },
                { offset: 1, color: percent > 0.8 ? '#FF8C42' : percent > 0.5 ? '#0099CC' : '#00B894' },
              ],
            };
          },
        },
        label: {
          show: true,
          position: 'right',
          color: '#E2E8F0',
          fontSize: 12,
          fontWeight: 'bold',
          formatter: '{c}',
        },
        showBackground: true,
        backgroundStyle: {
          color: 'rgba(30, 58, 95, 0.3)',
          borderRadius: [0, 6, 6, 0],
        },
      },
    ],
    animationDuration: 2000,
    animationEasing: 'elasticOut',
    animationDelay: (idx: number) => idx * 100,
  };

  return (
    <ReactECharts
      option={option}
      style={{ height, width: '100%' }}
      opts={{ renderer: 'canvas' }}
    />
  );
};
