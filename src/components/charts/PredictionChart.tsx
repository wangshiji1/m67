import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import type { OrderPrediction } from '../../../shared/types';

interface PredictionChartProps {
  data: OrderPrediction[];
  height?: number;
}

export const PredictionChart: React.FC<PredictionChartProps> = ({ data, height = 350 }) => {
  const option = useMemo(() => {
    const sortedData = [...data].sort((a, b) => a.hour - b.hour);
    const hours = sortedData.map(d => `${d.hour}:00`);
    const predicted = sortedData.map(d => d.predictedOrders);
    const lowerBound = sortedData.map(d => d.lowerBound);
    const upperBound = sortedData.map(d => d.upperBound);
    const confidences = sortedData.map(d => d.confidence);

    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(15, 30, 56, 0.95)',
        borderColor: '#1E3A5F',
        borderWidth: 1,
        textStyle: { color: '#fff' },
        formatter: (params: any) => {
          const data = params[0];
          const prediction = sortedData[data.dataIndex];
          const trendText = {
            up: '📈 上升',
            down: '📉 下降',
            stable: '➡️ 稳定',
          };
          return `
            <div style="padding: 8px;">
              <div style="font-weight: bold; margin-bottom: 8px;">${data.name}</div>
              <div style="margin-bottom: 4px;">
                <span style="color: #00D4FF;">● 预测订单量:</span>
                <span style="font-weight: bold; margin-left: 8px;">${prediction.predictedOrders}</span>
              </div>
              <div style="margin-bottom: 4px;">
                <span style="color: #6B7280;">置信区间:</span>
                <span style="margin-left: 8px;">${prediction.lowerBound} - ${prediction.upperBound}</span>
              </div>
              <div style="margin-bottom: 4px;">
                <span style="color: #6B7280;">置信度:</span>
                <span style="color: ${prediction.confidence >= 80 ? '#00E396' : prediction.confidence >= 60 ? '#FF6B35' : '#FF4560'}; margin-left: 8px;">${prediction.confidence}%</span>
              </div>
              <div>
                <span style="color: #6B7280;">趋势:</span>
                <span style="margin-left: 8px;">${trendText[prediction.trend]}</span>
              </div>
            </div>
          `;
        },
      },
      legend: {
        data: ['预测订单量', '置信区间'],
        textStyle: { color: '#9CA3AF' },
        top: 0,
        right: 0,
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: '15%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: hours,
        axisLine: { lineStyle: { color: '#1E3A5F' } },
        axisLabel: { color: '#9CA3AF', fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        axisLine: { lineStyle: { color: '#1E3A5F' } },
        axisLabel: { color: '#9CA3AF', fontSize: 11 },
        splitLine: { lineStyle: { color: '#1E3A5F', type: 'dashed' } },
      },
      series: [
        {
          name: '置信区间',
          type: 'line',
          data: upperBound,
          lineStyle: { opacity: 0 },
          stack: 'confidence',
          symbol: 'none',
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(0, 212, 255, 0.15)' },
                { offset: 1, color: 'rgba(0, 212, 255, 0.05)' },
              ],
            },
          },
        },
        {
          name: '置信区间下限',
          type: 'line',
          data: lowerBound.map((v, i) => upperBound[i] - v),
          lineStyle: { opacity: 0 },
          stack: 'confidence',
          symbol: 'none',
          areaStyle: {
            color: 'rgba(15, 30, 56, 0.9)',
          },
        },
        {
          name: '预测订单量',
          type: 'line',
          data: predicted,
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: {
            width: 3,
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 1, y2: 0,
              colorStops: [
                { offset: 0, color: '#00D4FF' },
                { offset: 1, color: '#00E396' },
              ],
            },
          },
          itemStyle: {
            color: '#00D4FF',
            borderColor: '#fff',
            borderWidth: 2,
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(0, 212, 255, 0.5)',
            },
          },
        },
        {
          name: '置信度',
          type: 'bar',
          data: confidences,
          yAxisIndex: 1,
          barWidth: '30%',
          itemStyle: {
            color: (params: any) => {
              const val = params.data;
              if (val >= 80) return 'rgba(0, 227, 150, 0.3)';
              if (val >= 60) return 'rgba(255, 107, 53, 0.3)';
              return 'rgba(255, 69, 96, 0.3)';
            },
            borderRadius: [4, 4, 0, 0],
          },
        },
      ],
      yAxis2: {
        type: 'value',
        min: 0,
        max: 100,
        axisLine: { show: false },
        axisLabel: { color: '#9CA3AF', fontSize: 11, formatter: '{value}%' },
        splitLine: { show: false },
      },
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
