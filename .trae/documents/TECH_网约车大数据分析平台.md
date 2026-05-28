## 1. 架构设计
```mermaid
graph TD
    subgraph "前端展示层"
        A["可视化大屏"] --> A1["ECharts图表组件"]
        A --> A2["热力图组件"]
        A --> A3["实时指标卡片"]
        B["多维查询报表"] --> B1["筛选条件组件"]
        B --> B2["数据表格组件"]
        B --> B3["图表切换组件"]
    end

    subgraph "API网关层"
        C["Express API服务器"]
    end

    subgraph "业务逻辑层"
        D["数据清洗模块"]
        E["指标计算引擎"]
        F["热力分析模块"]
        G["报表生成模块"]
    end

    subgraph "数据层"
        H["Mock数据生成器"]
        I["订单数据"]
        J["司机运力数据"]
        K["轨迹数据"]
        L["评价数据"]
    end

    A --> C
    B --> C
    C --> D
    C --> E
    C --> F
    C --> G
    D --> H
    E --> H
    F --> H
    G --> H
    H --> I
    H --> J
    H --> K
    H --> L
```

## 2. 技术描述
- **前端**：React@18 + TypeScript + Vite + TailwindCSS@3 + Zustand + ECharts@5 + React Router@6
- **后端**：Express@4 + TypeScript
- **数据处理**：使用内置算法进行数据清洗、聚合计算、热力分析
- **数据来源**：全量Mock数据生成，模拟真实网约车运营数据
- **初始化工具**：vite-init
- **图标库**：lucide-react

## 3. 路由定义
| 路由 | 页面 | 用途 |
|------|------|------|
| / | 首页导航 | 功能入口选择 |
| /dashboard | 可视化大屏 | 实时运营数据监控与展示 |
| /reports | 多维查询报表 | 多维度数据分析与导出 |

## 4. API 定义

### 4.1 TypeScript 类型定义
```typescript
// 通用筛选条件
interface QueryFilter {
  dateRange: [string, string];
  timeRange: [number, number];
  areas: string[];
  driverLevels: number[];
}

// 核心指标
interface CoreMetrics {
  totalOrders: number;
  onlineDrivers: number;
  completionRate: number;
  avgPickupTime: number;
  capacityGap: number;
  orderDensity: number;
  acceptanceRate: number;
  avgRating: number;
}

// 时段数据
interface TimeSlotData {
  hour: number;
  orders: number;
  availableDrivers: number;
  capacityGap: number;
  acceptanceRate: number;
  avgPickupTime: number;
}

// 区域数据
interface AreaData {
  areaId: string;
  areaName: string;
  lng: number;
  lat: number;
  orders: number;
  availableDrivers: number;
  capacityGap: number;
  orderDensity: number;
  avgRating: number;
}

// 热力点数据
interface HeatPoint {
  lng: number;
  lat: number;
  value: number;
  type: 'order' | 'driver';
}

// 司机数据
interface DriverData {
  driverId: string;
  driverName: string;
  level: number;
  ordersCompleted: number;
  acceptanceRate: number;
  avgRating: number;
  onlineHours: number;
  income: number;
}

// 订单流向数据
interface OrderFlow {
  source: string;
  target: string;
  value: number;
}

// 订单评价数据
interface OrderReview {
  orderId: string;
  driverId: string;
  rating: number;
  tags: string[];
  comment: string;
  createdAt: string;
}
```

### 4.2 API 接口列表
| 方法 | 路径 | 描述 | 请求参数 | 返回格式 |
|------|------|------|----------|----------|
| GET | /api/metrics/core | 获取实时核心指标 | - | CoreMetrics |
| GET | /api/metrics/timeslots | 获取时段分析数据 | dateRange, timeRange | TimeSlotData[] |
| GET | /api/metrics/areas | 获取区域分析数据 | dateRange, areas | AreaData[] |
| GET | /api/heatmap | 获取热力图数据 | dateRange, timeRange, type | HeatPoint[] |
| GET | /api/drivers/ranking | 获取司机排行数据 | dateRange, driverLevels, limit | DriverData[] |
| GET | /api/orders/flow | 获取订单流向数据 | dateRange, limit | OrderFlow[] |
| GET | /api/reviews | 获取评价数据 | dateRange, minRating | OrderReview[] |
| POST | /api/reports/export | 导出报表数据 | QueryFilter, format | 文件流 |

## 5. 服务器架构图
```mermaid
graph TD
    A["API入口 (app.ts)"] --> B["路由层 (routes/)"]
    B --> C["中间件层"]
    C --> C1["CORS处理"]
    C --> C2["请求日志"]
    C --> C3["参数校验"]
    
    B --> D["控制器层 (controllers/)"]
    D --> D1["MetricsController"]
    D --> D2["HeatmapController"]
    D --> D3["DriverController"]
    D --> D4["ReportController"]
    
    D --> E["服务层 (services/)"]
    E --> E1["DataCleaningService"]
    E --> E2["MetricsCalculationService"]
    E --> E3["HeatmapAnalysisService"]
    E --> E4["ReportGeneratorService"]
    
    E --> F["数据层 (data/)"]
    F --> F1["MockDataGenerator"]
    F --> F2["OrderDataStore"]
    F --> F3["DriverDataStore"]
    F --> F4["TrajectoryDataStore"]
    F --> F5["ReviewDataStore"]
```

## 6. 数据模型

### 6.1 数据模型ER图
```mermaid
erDiagram
    ORDER ||--o{ ORDER_REVIEW : has
    DRIVER ||--o{ ORDER : accepts
    DRIVER ||--o{ TRAJECTORY : has
    AREA ||--o{ ORDER : contains
    
    ORDER {
        string orderId PK
        string driverId FK
        string areaId FK
        datetime createdAt
        datetime acceptedAt
        datetime pickupAt
        datetime completedAt
        string startArea
        string endArea
        decimal startLng
        decimal startLat
        decimal endLng
        decimal endLat
        decimal distance
        decimal amount
        string status
    }
    
    DRIVER {
        string driverId PK
        string name
        int level
        decimal rating
        boolean isOnline
        decimal currentLng
        decimal currentLat
        int totalOrders
        int onlineHours
        decimal income
    }
    
    TRAJECTORY {
        string trajectoryId PK
        string driverId FK
        string orderId FK
        datetime timestamp
        decimal lng
        decimal lat
        decimal speed
    }
    
    ORDER_REVIEW {
        string reviewId PK
        string orderId FK
        string driverId FK
        int rating
        string[] tags
        string comment
        datetime createdAt
    }
    
    AREA {
        string areaId PK
        string name
        decimal centerLng
        decimal centerLat
        decimal boundary
    }
```

### 6.2 数据生成说明
系统内置Mock数据生成器，模拟以下真实数据：
- **订单数据**：每日生成5000-10000条订单，覆盖24个时段、30个区域
- **司机数据**：500名司机，分3个等级，实时模拟在线状态与位置
- **轨迹数据**：每条订单生成10-20个轨迹点
- **评价数据**：95%订单生成评价，1-5星评分，多个评价标签
- **时间分布**：早晚高峰订单量激增（8:00-9:00, 18:00-19:00）
- **区域分布**：核心商业区、交通枢纽订单密度高
