import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import type { HeatPoint } from '../../../shared/types';

interface HeatmapComponentProps {
  data: HeatPoint[];
  type?: 'order' | 'driver' | 'capacity';
  bounds?: {
    minLng: number;
    maxLng: number;
    minLat: number;
    maxLat: number;
    centerLng: number;
    centerLat: number;
  };
  height?: number | string;
  capacityData?: Array<{
    lng: number;
    lat: number;
    value: number;
    capacityGap: number;
    areaName: string;
  }>;
}

export const HeatmapComponent: React.FC<HeatmapComponentProps> = ({
  data,
  type = 'order',
  bounds,
  height = 400,
  capacityData,
}) => {
  const defaultBounds = useMemo(() => ({
    minLng: bounds?.minLng || 116.2,
    maxLng: bounds?.maxLng || 116.7,
    minLat: bounds?.minLat || 39.8,
    maxLat: bounds?.maxLat || 40.1,
    centerLng: bounds?.centerLng || 116.4,
    centerLat: bounds?.centerLat || 39.9,
  }), [bounds]);

  const getColorPalette = () => {
    if (type === 'driver') {
      return ['#00E396', '#00D4FF', '#0099CC'];
    } else if (type === 'capacity') {
      return ['#00E396', '#FBBF24', '#FF6B35', '#FF4560'];
    } else {
      return ['#00D4FF', '#FBBF24', '#FF6B35'];
    }
  };

  const heatmapData = useMemo(() => {
    if (type === 'capacity' && capacityData) {
      return capacityData.map(d => [d.lng, d.lat, d.value, d.capacityGap, d.areaName]);
    }
    return data.map(d => [d.lng, d.lat, d.value]);
  }, [data, type, capacityData]);

  const option: EChartsOption = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(15, 30, 56, 0.95)',
      borderColor: 'rgba(0, 212, 255, 0.3)',
      textStyle: {
        color: '#E2E8F0',
      },
      formatter: (params: any) => {
        const value = params.value;
        if (type === 'capacity' && value.length >= 5) {
          return `
            <div style="padding: 8px;">
              <div style="font-weight: bold; margin-bottom: 8px; color: #00D4FF;">${value[4]}</div>
              <div>运力缺口: <span style="color: ${value[3] > 0 ? '#FF6B35' : '#00E396'};">${value[3]} 人</span></div>
              <div>热度指数: <span style="color: #FBBF24;">${value[2].toFixed(1)}</span></div>
            </div>
          `;
        }
        return `
          <div style="padding: 8px;">
            <div>经度: ${value[0].toFixed(4)}</div>
            <div>纬度: ${value[1].toFixed(4)}</div>
            <div>热度: <span style="color: #00D4FF;">${value[2].toFixed(1)}</span></div>
          </div>
        `;
      },
    },
    visualMap: {
      min: 0,
      max: type === 'capacity' ? 100 : 80,
      left: 'left',
      bottom: '10%',
      text: ['高', '低'],
      textStyle: {
        color: '#94A3B8',
      },
      inRange: {
        color: getColorPalette(),
      },
      calculable: true,
      itemWidth: 15,
      itemHeight: 120,
    },
    xAxis: {
      type: 'value',
      min: defaultBounds.minLng - 0.02,
      max: defaultBounds.maxLng + 0.02,
      show: false,
    },
    yAxis: {
      type: 'value',
      min: defaultBounds.minLat - 0.02,
      max: defaultBounds.maxLat + 0.02,
      show: false,
    },
    geo: {
      map: 'china',
      show: false,
      roam: true,
      center: [defaultBounds.centerLng, defaultBounds.centerLat],
      zoom: 12,
    },
    series: [
      {
        name: type === 'order' ? '订单热力' : type === 'driver' ? '运力热力' : '运力缺口热力',
        type: 'effectScatter',
        coordinateSystem: 'cartesian2d',
        data: heatmapData,
        symbolSize: (val: number[]) => {
          const size = 8 + (val[2] / 100) * 30;
          return Math.min(40, Math.max(10, size));
        },
        rippleEffect: {
          brushType: 'stroke',
          scale: 2.5,
          period: 3,
        },
        itemStyle: {
          color: (params: any) => {
            const value = params.value[2];
            const colors = getColorPalette();
            if (value < 30) return colors[0];
            if (value < 60) return colors[1];
            return colors[2] || colors[1];
          },
          shadowBlur: 15,
          shadowColor: 'rgba(0, 212, 255, 0.5)',
        },
        emphasis: {
          scale: true,
          itemStyle: {
            shadowBlur: 25,
          },
        },
      },
      {
        name: '背景点',
        type: 'scatter',
        coordinateSystem: 'cartesian2d',
        data: heatmapData.map(d => [d[0], d[1], (d[2] as number) * 0.3]),
        symbolSize: (val: number[]) => {
          const size = 4 + (val[2] / 100) * 15;
          return Math.min(20, Math.max(5, size));
        },
        itemStyle: {
          color: (params: any) => {
            const value = params.value[2];
            const colors = getColorPalette();
            if (value < 30) return colors[0] + '40';
            if (value < 60) return colors[1] + '40';
            return (colors[2] || colors[1]) + '40';
          },
        },
        z: -1,
      },
    ],
    grid: {
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
    },
    animationDuration: 2000,
    animationEasing: 'cubicOut',
  };

  return (
    <div className="relative">
      <div className="absolute inset-0 bg-gradient-radial from-transparent via-dark-card/20 to-dark-bg/50 pointer-events-none z-10" />
      <ReactECharts
        option={option}
        style={{ height, width: '100%' }}
        opts={{ renderer: 'canvas' }}
        className="relative z-0"
      />
    </div>
  );
};
