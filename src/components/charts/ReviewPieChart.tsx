import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';

interface ReviewTagData {
  tag: string;
  count: number;
  sentiment: 'positive' | 'neutral' | 'negative';
}

interface ReviewPieChartProps {
  data: ReviewTagData[];
  height?: number;
}

export const ReviewPieChart: React.FC<ReviewPieChartProps> = ({ data, height = 300 }) => {
  const option = useMemo(() => {
    const sortedData = [...data].sort((a, b) => b.count - a.count);
    const colorMap: Record<string, string> = {
      positive: '#00E396',
      neutral: '#00D4FF',
      negative: '#FF4560',
    };

    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(15, 30, 56, 0.95)',
        borderColor: '#1E3A5F',
        borderWidth: 1,
        textStyle: {
          color: '#fff',
        },
        formatter: '{b}: {c} ({d}%)',
      },
      legend: {
        orient: 'vertical',
        right: '5%',
        top: 'center',
        textStyle: {
          color: '#9CA3AF',
          fontSize: 12,
        },
        itemWidth: 12,
        itemHeight: 12,
        itemGap: 12,
      },
      series: [
        {
          name: '评价标签',
          type: 'pie',
          radius: ['40%', '70%'],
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
            name: item.tag,
            itemStyle: {
              color: {
                type: 'radial',
                x: 0.5,
                y: 0.5,
                r: 0.5,
                colorStops: [
                  { offset: 0, color: colorMap[item.sentiment] },
                  { offset: 1, color: colorMap[item.sentiment] + '80' },
                ],
              },
            },
          })),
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
