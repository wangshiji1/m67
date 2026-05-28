import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import type { OrderFlow } from '../../../shared/types';

interface OrderFlowChartProps {
  data: OrderFlow[];
  height?: number | string;
}

export const OrderFlowChart: React.FC<OrderFlowChartProps> = ({ data, height = 350 }) => {
  const { nodes, links } = useMemo(() => {
    const nodeSet = new Set<string>();
    const links: Array<{
      source: string;
      target: string;
      value: number;
    }> = [];

    data.forEach(flow => {
      nodeSet.add(flow.source);
      nodeSet.add(flow.target);
      links.push({
        source: flow.source,
        target: flow.target,
        value: flow.value,
      });
    });

    const nodes = Array.from(nodeSet).map(name => ({
      name: name.length > 6 ? name.slice(0, 6) + '...' : name,
      fullName: name,
    }));

    return { nodes, links };
  }, [data]);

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
        if (params.dataType === 'edge') {
          const source = data.find(d => d.source === params.data.source || d.source.includes(params.data.source))?.source || params.data.source;
          const target = data.find(d => d.target === params.data.target || d.target.includes(params.data.target))?.target || params.data.target;
          return `
            <div style="padding: 8px;">
              <div style="font-weight: bold; margin-bottom: 8px; color: #00D4FF;">订单流向</div>
              <div>${source} → ${target}</div>
              <div>订单量: <span style="color: #00D4FF;">${params.data.value}</span></div>
            </div>
          `;
        }
        return `<div style="padding: 8px;"><strong>${params.name}</strong></div>`;
      },
    },
    series: [
      {
        type: 'sankey',
        emphasis: {
          focus: 'adjacency',
        },
        data: nodes,
        links: links,
        nodeWidth: 15,
        nodeGap: 12,
        layoutIterations: 32,
        label: {
          color: '#E2E8F0',
          fontSize: 10,
          formatter: (params: any) => {
            return params.data.fullName || params.name;
          },
        },
        itemStyle: {
          color: (params: any) => {
            const index = params.dataIndex % 5;
            const colors = ['#00D4FF', '#FF6B35', '#00E396', '#7C3AED', '#FBBF24'];
            return colors[index];
          },
          borderWidth: 0,
        },
        lineStyle: {
          color: 'gradient',
          curveness: 0.5,
          opacity: 0.4,
        },
        levels: [
          {
            depth: 0,
            itemStyle: {
              color: '#00D4FF',
            },
            lineStyle: {
              color: 'source',
              opacity: 0.3,
            },
          },
          {
            depth: 1,
            itemStyle: {
              color: '#FF6B35',
            },
            lineStyle: {
              color: 'source',
              opacity: 0.3,
            },
          },
        ],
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
