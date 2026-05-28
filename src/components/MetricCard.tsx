import React from 'react';
import { useCountUpDelayed } from '../hooks/useCountUp';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '../lib/utils';

interface MetricCardProps {
  title: string;
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  color?: 'cyan' | 'orange' | 'green' | 'red' | 'purple' | 'yellow';
  icon?: React.ReactNode;
  delay?: number;
}

const colorClasses = {
  cyan: 'from-neon-cyan/20 to-transparent border-neon-cyan/50',
  orange: 'from-neon-orange/20 to-transparent border-neon-orange/50',
  green: 'from-neon-green/20 to-transparent border-neon-green/50',
  red: 'from-neon-red/20 to-transparent border-neon-red/50',
  purple: 'from-neon-purple/20 to-transparent border-neon-purple/50',
  yellow: 'from-neon-yellow/20 to-transparent border-neon-yellow/50',
};

const textColorClasses = {
  cyan: 'text-neon-cyan',
  orange: 'text-neon-orange',
  green: 'text-neon-green',
  red: 'text-neon-red',
  purple: 'text-neon-purple',
  yellow: 'text-neon-yellow',
};

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  suffix = '',
  prefix = '',
  decimals = 0,
  trend,
  trendValue,
  color = 'cyan',
  icon,
  delay = 0,
}) => {
  const count = useCountUpDelayed(value, 2000, decimals, delay);

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl bg-gradient-to-br p-5 border',
        'hover:scale-[1.02] transition-all duration-300',
        'animate-slide-in-up',
        colorClasses[color]
      )}
      style={{ animationDelay: `${delay}ms`, opacity: 0 }}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/5 to-transparent rounded-full -translate-y-1/2 translate-x-1/2" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-400 font-medium">{title}</span>
          {icon && <div className={textColorClasses[color]}>{icon}</div>}
        </div>
        
        <div className="flex items-baseline gap-1 mb-2">
          {prefix && <span className="text-xl text-gray-400">{prefix}</span>}
          <span className={cn('text-3xl font-bold font-mono animate-number', textColorClasses[color])}>
            {count.toLocaleString('zh-CN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
          </span>
          {suffix && <span className="text-lg text-gray-400 ml-1">{suffix}</span>}
        </div>
        
        {trend && trendValue && (
          <div className="flex items-center gap-1 text-sm">
            {trend === 'up' ? (
              <TrendingUp className="w-4 h-4 text-neon-green" />
            ) : trend === 'down' ? (
              <TrendingDown className="w-4 h-4 text-neon-red" />
            ) : null}
            <span className={cn(
              trend === 'up' ? 'text-neon-green' : trend === 'down' ? 'text-neon-red' : 'text-gray-400'
            )}>
              {trendValue}
            </span>
          </div>
        )}
      </div>
      
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-current to-transparent opacity-20"
        style={{ color: color === 'cyan' ? '#00D4FF' : color === 'orange' ? '#FF6B35' : '#00E396' }} />
    </div>
  );
};
