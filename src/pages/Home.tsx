import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, FileBarChart, TrendingUp, Users, MapPin, Star, BarChart3, ArrowRight, Zap, Target, Eye } from 'lucide-react';
import { useDataStore } from '../store/useDataStore';
import { MetricCard } from '../components/MetricCard';
import { cn } from '../lib/utils';

const Home: React.FC = () => {
  const { coreMetrics, fetchCoreMetrics } = useDataStore();

  useEffect(() => {
    fetchCoreMetrics();
  }, [fetchCoreMetrics]);

  const features = [
    {
      icon: LayoutDashboard,
      title: '可视化大屏',
      description: '实时监控核心运营指标，直观展示运力分布与订单热力',
      path: '/dashboard',
      color: 'cyan',
      gradient: 'from-neon-cyan/20 to-transparent',
    },
    {
      icon: FileBarChart,
      title: '多维查询报表',
      description: '多维度交叉分析，支持时段、区域、司机等多条件筛选',
      path: '/reports',
      color: 'orange',
      gradient: 'from-neon-orange/20 to-transparent',
    },
    {
      icon: TrendingUp,
      title: '运力热力分析',
      description: '基于地理信息的热力图分析，精准识别运力缺口',
      path: '/dashboard',
      color: 'green',
      gradient: 'from-neon-green/20 to-transparent',
    },
    {
      icon: Target,
      title: '调度决策支撑',
      description: '数据驱动的调度建议，优化资源配置提升效率',
      path: '/reports',
      color: 'purple',
      gradient: 'from-neon-purple/20 to-transparent',
    },
  ];

  const stats = [
    { icon: MapPin, label: '覆盖区域', value: '30+', color: 'text-neon-cyan' },
    { icon: Users, label: '在线司机', value: '500+', color: 'text-neon-green' },
    { icon: BarChart3, label: '日均订单', value: '10K+', color: 'text-neon-orange' },
    { icon: Star, label: '平均评分', value: '4.8', color: 'text-neon-yellow' },
  ];

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-16 pt-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neon-cyan/10 border border-neon-cyan/30 mb-6">
          <Zap className="w-4 h-4 text-neon-cyan" />
          <span className="text-neon-cyan text-sm font-medium">数据驱动 · 智能调度 · 高效运营</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-bold font-display mb-6">
          <span className="text-gradient-cyan">网约车</span>
          <span className="text-white"> 大数据分析平台</span>
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
          整合订单、司机运力、行驶轨迹、订单评价全量数据，
          <br className="hidden md:block" />
          为运营调度提供全方位数据支撑
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            to="/dashboard"
            className="group flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-neon-cyan to-neon-cyan/80 text-dark-bg font-bold rounded-xl hover:shadow-lg hover:shadow-neon-cyan/30 transition-all duration-300 hover:scale-105"
          >
            <Eye className="w-5 h-5" />
            查看可视化大屏
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            to="/reports"
            className="flex items-center gap-2 px-8 py-4 bg-glass border border-dark-border text-white font-bold rounded-xl hover:border-neon-cyan/50 hover:bg-dark-card transition-all duration-300"
          >
            <FileBarChart className="w-5 h-5" />
            进入多维分析
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-glass border border-dark-border rounded-xl p-6 text-center animate-slide-in-up"
            style={{ animationDelay: `${index * 100}ms`, opacity: 0 }}
          >
            <stat.icon className={cn('w-8 h-8 mx-auto mb-3', stat.color)} />
            <div className="text-3xl font-bold font-mono text-white mb-1">{stat.value}</div>
            <div className="text-sm text-gray-400">{stat.label}</div>
          </div>
        ))}
      </div>

      {coreMetrics && (
        <div className="mb-16">
          <h2 className="text-2xl font-bold font-display mb-6 text-white">实时核心指标</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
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
              delay={100}
            />
            <MetricCard
              title="完单率"
              value={coreMetrics.completionRate}
              icon={<Target size={20} />}
              color="orange"
              suffix="%"
              decimals={1}
              trend="up"
              trendValue="+2.1%"
              delay={200}
            />
            <MetricCard
              title="运力缺口"
              value={coreMetrics.capacityGap}
              icon={<Zap size={20} />}
              color="red"
              suffix="人"
              trend="down"
              trendValue="-5.2%"
              delay={300}
            />
            <MetricCard
              title="平均评分"
              value={coreMetrics.avgRating}
              icon={<Star size={20} />}
              color="yellow"
              decimals={2}
              trend="up"
              trendValue="+0.3"
              delay={400}
            />
          </div>
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold font-display mb-6 text-white">核心功能</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature, index) => (
            <Link
              key={index}
              to={feature.path}
              className={cn(
                'group relative overflow-hidden rounded-2xl p-8 border transition-all duration-500 hover:scale-[1.02]',
                'bg-gradient-to-br',
                feature.gradient,
                'border-dark-border hover:border-neon-cyan/50'
              )}
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-white/5 to-transparent rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-500" />
              
              <div className="relative z-10">
                <div className={cn(
                  'w-14 h-14 rounded-xl flex items-center justify-center mb-6',
                  feature.color === 'cyan' ? 'bg-neon-cyan/20 text-neon-cyan' :
                  feature.color === 'orange' ? 'bg-neon-orange/20 text-neon-orange' :
                  feature.color === 'green' ? 'bg-neon-green/20 text-neon-green' :
                  'bg-neon-purple/20 text-neon-purple'
                )}>
                  <feature.icon size={28} />
                </div>
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-neon-cyan transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-400 mb-4">{feature.description}</p>
                <div className="flex items-center gap-2 text-sm font-medium text-neon-cyan">
                  立即体验
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-16 p-8 rounded-2xl bg-gradient-to-r from-neon-cyan/10 via-neon-purple/10 to-neon-orange/10 border border-dark-border">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-bold text-white mb-2">准备好开始了吗？</h3>
            <p className="text-gray-400">立即进入数据可视化大屏，实时监控运营状态</p>
          </div>
          <Link
            to="/dashboard"
            className="flex items-center gap-2 px-6 py-3 bg-neon-cyan text-dark-bg font-bold rounded-xl hover:shadow-lg hover:shadow-neon-cyan/30 transition-all duration-300"
          >
            开始使用
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;
