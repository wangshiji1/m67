import React, { useEffect, useState } from 'react';
import { RefreshCw, Users, BarChart3, Zap, Star, Clock, DollarSign, MapPin, Car, Layers, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { useDataStore } from '../store/useDataStore';
import { MetricCard } from '../components/MetricCard';
import { TimeTrendChart } from '../components/charts/TimeTrendChart';
import { AreaRankingChart } from '../components/charts/AreaRankingChart';
import { HeatmapComponent } from '../components/charts/HeatmapComponent';
import { OrderFlowChart } from '../components/charts/OrderFlowChart';
import { PredictionChart } from '../components/charts/PredictionChart';
import { cn } from '../lib/utils';

type HeatmapType = 'order' | 'driver' | 'capacity';

const Dashboard: React.FC = () => {
  const {
    coreMetrics,
    timeSlotData,
    areaData,
    driverRanking,
    orderFlow,
    heatmapData,
    capacityHeatmap,
    heatmapBounds,
    predictions,
    capacityRecommendation,
    loading,
    fetchAllDashboardData,
  } = useDataStore();

  const [heatmapType, setHeatmapType] = useState<HeatmapType>('order');
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  useEffect(() => {
    fetchAllDashboardData();
    
    const interval = setInterval(() => {
      fetchAllDashboardData();
      setLastUpdate(new Date());
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchAllDashboardData]);

  const handleRefresh = () => {
    fetchAllDashboardData();
    setLastUpdate(new Date());
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display text-white mb-2">
            可视化大屏
          </h1>
          <p className="text-gray-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
            实时运营数据监控
            <span className="text-sm text-gray-500 ml-4">
              最后更新: {formatTime(lastUpdate)}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-dark-card rounded-lg p-1 border border-dark-border">
            {[
              { type: 'order' as HeatmapType, label: '订单热力', icon: MapPin },
              { type: 'driver' as HeatmapType, label: '运力热力', icon: Car },
              { type: 'capacity' as HeatmapType, label: '运力缺口', icon: Zap },
            ].map((item) => (
              <button
                key={item.type}
                onClick={() => setHeatmapType(item.type)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-300',
                  heatmapType === item.type
                    ? 'bg-neon-cyan/20 text-neon-cyan'
                    : 'text-gray-400 hover:text-white hover:bg-dark-bg'
                )}
              >
                <item.icon size={16} />
                {item.label}
              </button>
            ))}
          </div>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-glass border border-dark-border rounded-lg text-white hover:border-neon-cyan/50 transition-all duration-300 disabled:opacity-50"
          >
            <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin')} />
            刷新数据
          </button>
        </div>
      </div>

      {coreMetrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
          <MetricCard
            title="今日订单量"
            value={coreMetrics.totalOrders}
            icon={<BarChart3 size={20} />}
            color="cyan"
            suffix="单"
            trend="up"
            trendValue="+12.5%"
            delay={0}
          />
          <MetricCard
            title="在线司机"
            value={coreMetrics.onlineDrivers}
            icon={<Users size={20} />}
            color="green"
            suffix="人"
            trend="up"
            trendValue="+8.3%"
            delay={50}
          />
          <MetricCard
            title="完单率"
            value={coreMetrics.completionRate}
            icon={<Layers size={20} />}
            color="orange"
            suffix="%"
            decimals={1}
            trend="up"
            trendValue="+2.1%"
            delay={100}
          />
          <MetricCard
            title="平均接驾时长"
            value={coreMetrics.avgPickupTime}
            icon={<Clock size={20} />}
            color="purple"
            suffix="分钟"
            decimals={1}
            trend="down"
            trendValue="-1.2分钟"
            delay={150}
          />
          <MetricCard
            title="运力缺口"
            value={coreMetrics.capacityGap}
            icon={<Zap size={20} />}
            color="red"
            suffix="人"
            trend="down"
            trendValue="-5.2%"
            delay={200}
          />
          <MetricCard
            title="总营收"
            value={coreMetrics.totalRevenue}
            icon={<DollarSign size={20} />}
            color="yellow"
            prefix="¥"
            decimals={0}
            trend="up"
            trendValue="+15.8%"
            delay={250}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-glass border border-dark-border rounded-2xl p-6 animate-slide-in-up" style={{ opacity: 0 }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-neon-cyan" />
              24小时订单趋势
            </h2>
            <div className="text-sm text-gray-400">实时更新</div>
          </div>
          {timeSlotData.length > 0 && (
            <TimeTrendChart data={timeSlotData} height={320} />
          )}
        </div>

        <div className="bg-glass border border-dark-border rounded-2xl p-6 animate-slide-in-up" style={{ opacity: 0, animationDelay: '100ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-neon-orange" />
              运力缺口预警
            </h2>
          </div>
          <div className="space-y-3 max-h-[320px] overflow-y-auto scrollbar-dark pr-2">
            {areaData.slice(0, 8).map((area, index) => (
              <div
                key={area.areaId}
                className="flex items-center justify-between p-3 rounded-lg bg-dark-card/50 hover:bg-dark-card transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold',
                    index < 3 ? 'bg-neon-red/20 text-neon-red' : 'bg-dark-border text-gray-400'
                  )}>
                    {index + 1}
                  </span>
                  <div>
                    <div className="text-sm font-medium text-white">{area.areaName}</div>
                    <div className="text-xs text-gray-400">订单: {area.orders}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={cn(
                    'text-sm font-bold',
                    area.capacityGap > 5 ? 'text-neon-red' : area.capacityGap > 0 ? 'text-neon-orange' : 'text-neon-green'
                  )}>
                    {area.capacityGap > 0 ? `缺口 ${area.capacityGap}人` : '充足'}
                  </div>
                  <div className="text-xs text-gray-400">司机: {area.availableDrivers}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-glass border border-dark-border rounded-2xl p-6 animate-slide-in-up" style={{ opacity: 0, animationDelay: '200ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-neon-green" />
              未来24小时订单量预测
            </h2>
            <div className="text-sm text-gray-400">
              基于加权移动平均算法
            </div>
          </div>
          {predictions.length > 0 && (
            <PredictionChart data={predictions} height={320} />
          )}
        </div>

        <div className="bg-glass border border-dark-border rounded-2xl p-6 animate-slide-in-up" style={{ opacity: 0, animationDelay: '300ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-neon-orange" />
              运力调度建议
            </h2>
          </div>
          {capacityRecommendation && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-dark-card/50 border border-neon-cyan/20">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-neon-green" />
                  <span className="text-sm font-medium text-white">运力概况</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-gray-400">当前在线司机</div>
                    <div className="text-neon-cyan font-bold font-mono">{capacityRecommendation.currentDrivers} 人</div>
                  </div>
                  <div>
                    <div className="text-gray-400">预计所需司机</div>
                    <div className="text-neon-orange font-bold font-mono">{capacityRecommendation.requiredDrivers} 人</div>
                  </div>
                  <div>
                    <div className="text-gray-400">运力缺口</div>
                    <div className={cn(
                      'font-bold font-mono',
                      capacityRecommendation.gap > 10 ? 'text-neon-red' : 
                      capacityRecommendation.gap > 0 ? 'text-neon-orange' : 'text-neon-green'
                    )}>
                      {capacityRecommendation.gap > 0 ? `缺 ${capacityRecommendation.gap} 人` : '充足'}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400">高峰时段</div>
                    <div className="text-neon-yellow font-bold font-mono">{capacityRecommendation.peakHour}:00</div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium text-white mb-2">调度建议</div>
                {capacityRecommendation.suggestions?.map((suggestion: string, index: number) => (
                  <div key={index} className="flex items-start gap-2 p-3 rounded-lg bg-dark-card/30">
                    <AlertTriangle className={cn(
                      'w-4 h-4 mt-0.5 flex-shrink-0',
                      index === 0 ? 'text-neon-red' : index === 1 ? 'text-neon-orange' : 'text-neon-yellow'
                    )} />
                    <span className="text-sm text-gray-300">{suggestion}</span>
                  </div>
                ))}
              </div>

              {capacityRecommendation.hotspots && capacityRecommendation.hotspots.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-medium text-white mb-2">热点区域预警</div>
                  {capacityRecommendation.hotspots.map((hotspot: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-dark-card/30">
                      <span className="text-sm text-white">{hotspot.areaName}</span>
                      <span className="text-xs px-2 py-1 rounded bg-neon-red/20 text-neon-red">
                        缺 {hotspot.gap} 人
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-glass border border-dark-border rounded-2xl p-6 animate-slide-in-up" style={{ opacity: 0, animationDelay: '400ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-neon-cyan" />
              {heatmapType === 'order' ? '订单热力分布' : heatmapType === 'driver' ? '运力热力分布' : '运力缺口热力'}
            </h2>
          </div>
          <HeatmapComponent
            data={heatmapData}
            type={heatmapType}
            bounds={heatmapBounds || undefined}
            capacityData={capacityHeatmap}
            height={380}
          />
        </div>

        <div className="bg-glass border border-dark-border rounded-2xl p-6 animate-slide-in-up" style={{ opacity: 0, animationDelay: '500ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-neon-green" />
              TOP 10 区域订单排行
            </h2>
          </div>
          {areaData.length > 0 && (
            <AreaRankingChart data={areaData} height={380} />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-glass border border-dark-border rounded-2xl p-6 animate-slide-in-up" style={{ opacity: 0, animationDelay: '600ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-neon-purple" />
              订单流向分析
            </h2>
          </div>
          {orderFlow.length > 0 && (
            <OrderFlowChart data={orderFlow} height={350} />
          )}
        </div>

        <div className="bg-glass border border-dark-border rounded-2xl p-6 animate-slide-in-up" style={{ opacity: 0, animationDelay: '700ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Star className="w-5 h-5 text-neon-yellow" />
              司机运力排行 TOP 10
            </h2>
          </div>
          <div className="space-y-3 max-h-[350px] overflow-y-auto scrollbar-dark pr-2">
            {driverRanking.slice(0, 10).map((driver, index) => (
              <div
                key={driver.driverId}
                className="flex items-center justify-between p-3 rounded-lg bg-dark-card/50 hover:bg-dark-card transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className={cn(
                    'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold',
                    index === 0 ? 'bg-neon-yellow/20 text-neon-yellow' :
                    index === 1 ? 'bg-gray-300/20 text-gray-300' :
                    index === 2 ? 'bg-neon-orange/20 text-neon-orange' :
                    'bg-dark-border text-gray-400'
                  )}>
                    {index + 1}
                  </span>
                  <div>
                    <div className="text-sm font-medium text-white">{driver.driverName}</div>
                    <div className="text-xs text-gray-400">
                      Lv.{driver.level} · {driver.onlineHours}h在线
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-neon-cyan">{driver.ordersCompleted} 单</div>
                  <div className="text-xs text-gray-400">
                    评分: <span className="text-neon-yellow">{driver.avgRating}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
