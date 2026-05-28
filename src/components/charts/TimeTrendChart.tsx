import React from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import type { TimeSlotData } from '../../../shared/types';

interface TimeTrendChartProps {
  data: TimeSlotData[];
  height?: number | string;
}

export const TimeTrendChart: React.FC<TimeTrendChartProps> = ({ data, height = 300 }) => {
  const option: EChartsOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 30, 56, 0.95)',
      borderColor: 'rgba(0, 212, 255, 0.3)',
      textStyle: {
        color: '#E2E8F0',
      },
      axisPointer: {
        type: 'cross',
        lineStyle: {
          color: 'rgba(0, 212, 255, 0.5)',
        },
      },
    },
    legend: {
      data: ['订单量', '可用司机', '运力缺口'],
      textStyle: {
        color: '#94A3B8',
      },
      top: 10,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '60px',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: data.map(d => `${d.hour}:00`),
      axisLine: {
        lineStyle: {
          color: 'rgba(30, 58, 95, 0.8)',
        },
      },
      axisLabel: {
        color: '#94A3B8',
        fontSize: 11,
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: 'rgba(30, 58, 95, 0.3)',
        },
      },
    },
    yAxis: [
      {
        type: 'value',
        name: '数量',
        axisLine: {
          lineStyle: {
            color: 'rgba(30, 58, 95, 0.8)',
          },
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
      {
        type: 'value',
        name: '缺口',
        axisLine: {
          lineStyle: {
            color: 'rgba(30, 58, 95, 0.8)',
          },
        },
        axisLabel: {
          color: '#94A3B8',
          fontSize: 11,
        },
        splitLine: {
          show: false,
        },
      },
    ],
    series: [
      {
        name: '订单量',
        type: 'line',
        smooth: true,
        data: data.map(d => d.orders),
        lineStyle: {
          width: 3,
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: '#00D4FF' },
              { offset: 1, color: '#0099CC' },
            ],
          },
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(0, 212, 255, 0.3)' },
              { offset: 1, color: 'rgba(0, 212, 255, 0.02)' },
            ],
          },
        },
        symbol: 'circle',
        symbolSize: 6,
        itemStyle: {
          color: '#00D4FF',
          borderColor: '#fff',
          borderWidth: 2,
        },
      },
      {
        name: '可用司机',
        type: 'line',
        smooth: true,
        data: data.map(d => d.availableDrivers),
        lineStyle: {
          width: 2,
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: '#00E396' },
              { offset: 1, color: '#00B894' },
            ],
          },
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(0, 227, 150, 0.2)' },
              { offset: 1, color: 'rgba(0, 227, 150, 0.02)' },
            ],
          },
        },
        symbol: 'circle',
        symbolSize: 5,
        itemStyle: {
          color: '#00E396',
          borderColor: '#fff',
          borderWidth: 2,
        },
      },
      {
        name: '运力缺口',
        type: 'bar',
        yAxisIndex: 1,
        data: data.map(d => d.capacityGap),
        itemStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(255, 107, 53, 0.8)' },
              { offset: 1, color: 'rgba(255, 107, 53, 0.3)' },
            ],
          },
          borderRadius: [4, 4, 0, 0],
        },
        barWidth: '40%',
      },
    ],
    animationDuration: 2000,
    animationEasing: 'cubicOut',
  };

  return (
    <ReactECharts
      option={option}
      style={{ height, width: '100%' }}
      opts={{ renderer: 'canvas' }}
    />
  );
};
