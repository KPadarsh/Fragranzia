import React, { useState, useEffect } from "react";
import { 
  TrendingUp, 
  ShoppingBag, 
  Box, 
  Users, 
  RotateCw,
  TrendingDown,
  DollarSign
} from "lucide-react";
import AdminService from "../../../service/AdminService";

const AdminDashboardPage = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastSync, setLastSync] = useState("");

  const { getOrders, getProduct, getCategory } = AdminService();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ordersRes, productsRes, categoriesRes] = await Promise.all([
        getOrders(),
        getProduct(),
        getCategory()
      ]);

      if (ordersRes && ordersRes.data) {
        setOrders(ordersRes.data);
      }
      if (productsRes && productsRes.data) {
        setProducts(productsRes.data);
      } else if (Array.isArray(productsRes)) {
        setProducts(productsRes);
      }
      if (categoriesRes && categoriesRes.data) {
        setCategories(categoriesRes.data);
      } else if (Array.isArray(categoriesRes)) {
        setCategories(categoriesRes);
      }

      setLastSync(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 1. STATS CALCULATION
  const totalSales = orders.reduce((sum, order) => sum + (order.totalPrice || 0), 0);
  const totalOrders = orders.length;
  const totalProducts = products.length;
  
  // Calculate unique customers based on email or shipping fullName
  const uniqueCustomers = new Set(
    orders.map(order => order.user?.email || order.shippingAddress?.fullName).filter(Boolean)
  ).size;

  const averageOrderValue = totalOrders > 0 ? Math.round(totalSales / totalOrders) : 0;

  // 2. LINE CHART DATA (Weekly Orders Overview)
  // Get last 7 days starting from today going backward
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split("T")[0];
  }).reverse();

  const ordersByDay = last7Days.map(dateStr => {
    const count = orders.filter(order => order.createdAt.startsWith(dateStr)).length;
    // Format label as "Jun 29"
    const [year, month, day] = dateStr.split("-");
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formattedLabel = `${monthNames[parseInt(month) - 1]} ${day}`;
    return { date: formattedLabel, count };
  });

  // Calculate SVG line path points
  const maxCount = Math.max(...ordersByDay.map(d => d.count), 2); // default max scale of at least 2
  const paddingX = 40;
  const paddingY = 30;
  const width = 600;
  const height = 240;
  const chartWidth = width - paddingX * 2;
  const chartHeight = height - paddingY * 2;

  const points = ordersByDay.map((d, index) => {
    const x = paddingX + (index / (ordersByDay.length - 1)) * chartWidth;
    const y = height - paddingY - (d.count / maxCount) * chartHeight;
    return { x, y };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  // Area path for gradient fill
  const areaPath = points.length > 0 
    ? `${linePath} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`
    : "";

  // 3. CATEGORY DONUT CHART DATA (Sales by Category)
  // Group orders items by category
  const categorySalesMap = {};
  orders.forEach(order => {
    order.orderItems?.forEach(item => {
      const product = item.product || {};
      const catId = product.category || "Uncategorized";
      const itemPrice = item.price || product.price || 0;
      const sales = itemPrice * item.quantity;
      categorySalesMap[catId] = (categorySalesMap[catId] || 0) + sales;
    });
  });

  const categoryColorPalette = [
    "#00354B", // Dark Prussian
    "#0da461", // Green accent
    "#3b82f6", // Blue
    "#8b5cf6", // Purple
    "#f59e0b", // Amber
    "#ec4899", // Pink
    "#6b7280"  // Gray
  ];

  const categorySalesData = Object.entries(categorySalesMap).map(([catId, salesValue]) => {
    const matchedCategory = categories.find(c => c._id === catId || c.id === catId);
    const catName = matchedCategory ? matchedCategory.name : "Perfumes";
    return {
      id: catId,
      name: catName,
      sales: salesValue
    };
  }).sort((a, b) => b.sales - a.sales);

  const totalCatSales = categorySalesData.reduce((sum, item) => sum + item.sales, 0);

  // Calculate slices for donut chart SVG
  let currentPercentageSum = 0;
  const donutSlices = categorySalesData.map((item, index) => {
    const percentage = totalCatSales > 0 ? (item.sales / totalCatSales) * 100 : 0;
    const color = categoryColorPalette[index % categoryColorPalette.length];
    const slice = {
      ...item,
      percentage,
      color,
      offset: currentPercentageSum
    };
    currentPercentageSum += percentage;
    return slice;
  });

  // Today's formatted label
  const formattedToday = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="flex flex-col gap-6 relative h-full">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">{formattedToday}</p>
        </div>
        <div className="flex items-center gap-2 self-end sm:self-auto text-xs text-gray-500 bg-white px-3 py-1.5 rounded-md border border-gray-200 shadow-sm">
          <RotateCw 
            size={14} 
            className={`cursor-pointer hover:text-green-600 transition-colors ${loading ? "animate-spin" : ""}`}
            onClick={fetchData}
          />
          <span>Last sync: {lastSync || "never"}</span>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 min-h-[400px] bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col items-center justify-center gap-2 text-gray-500">
          <RotateCw className="h-8 w-8 animate-spin text-[#0da461]" />
          <span className="text-sm font-medium">Loading Dashboard statistics...</span>
        </div>
      ) : (
        <>
          {/* Stats Cards Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Total Sales Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                  Total Sales
                </span>
                <span className="text-2xl font-bold text-gray-900 block">
                  ₹{totalSales.toLocaleString()}
                </span>
                <span className="text-[10px] font-medium text-emerald-600 flex items-center gap-0.5 mt-1">
                  <TrendingUp size={10} />
                  Realistic Store Total
                </span>
              </div>
              <div className="h-12 w-12 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
                <span className="text-xl font-bold">₹</span>
              </div>
            </div>

            {/* Total Orders Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                  Total Orders
                </span>
                <span className="text-2xl font-bold text-gray-900 block">
                  {totalOrders}
                </span>
                <span className="text-[10px] font-medium text-blue-600 flex items-center gap-0.5 mt-1">
                  <ShoppingBag size={10} />
                  AOV: ₹{averageOrderValue}
                </span>
              </div>
              <div className="h-12 w-12 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center">
                <ShoppingBag size={20} />
              </div>
            </div>

            {/* Products Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                  Products
                </span>
                <span className="text-2xl font-bold text-gray-900 block">
                  {totalProducts}
                </span>
                <span className="text-[10px] font-medium text-purple-600 flex items-center gap-0.5 mt-1">
                  <Box size={10} />
                  Live in Catalog
                </span>
              </div>
              <div className="h-12 w-12 rounded-lg bg-purple-50 text-purple-600 border border-purple-100 flex items-center justify-center">
                <Box size={20} />
              </div>
            </div>

            {/* Customers Card */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm flex items-center justify-between transition-all hover:shadow-md">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                  Customers
                </span>
                <span className="text-2xl font-bold text-gray-900 block">
                  {uniqueCustomers}
                </span>
                <span className="text-[10px] font-medium text-amber-600 flex items-center gap-0.5 mt-1">
                  <Users size={10} />
                  Registered Accounts
                </span>
              </div>
              <div className="h-12 w-12 rounded-lg bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center">
                <Users size={20} />
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Weekly Orders Overview (Line Chart) */}
            <div className="lg:col-span-2 bg-white border border-gray-200 rounded-lg p-5 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="font-bold text-gray-800 text-sm">Weekly Orders Overview</h3>
                  <p className="text-[10px] text-gray-400 mt-0.5">Real-time status updates</p>
                </div>
                <button 
                  onClick={fetchData} 
                  className="text-[10px] font-bold px-3 py-1 rounded bg-[#0da461]/10 text-[#0da461] hover:bg-[#0da461]/20 transition-all border border-[#0da461]/20 cursor-pointer"
                >
                  Realtime Sync
                </button>
              </div>

              {/* Custom SVG Line Chart */}
              <div className="relative w-full h-[240px]">
                <svg className="w-full h-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0da461" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#0da461" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal grid lines */}
                  {Array.from({ length: 4 }).map((_, i) => {
                    const y = paddingY + (i / 3) * chartHeight;
                    const val = Math.round(maxCount - (i / 3) * maxCount);
                    return (
                      <g key={i} className="opacity-40">
                        <line 
                          x1={paddingX} 
                          y1={y} 
                          x2={width - paddingX} 
                          y2={y} 
                          stroke="#e5e7eb" 
                          strokeWidth="1" 
                          strokeDasharray="4 4"
                        />
                        <text 
                          x={paddingX - 10} 
                          y={y + 4} 
                          textAnchor="end" 
                          className="text-[10px] font-mono fill-gray-400"
                        >
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {/* Area gradient below line */}
                  {areaPath && (
                    <path d={areaPath} fill="url(#chartGradient)" />
                  )}

                  {/* Line path */}
                  {linePath && (
                    <path 
                      d={linePath} 
                      fill="none" 
                      stroke="#0da461" 
                      strokeWidth="3" 
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Data points */}
                  {points.map((p, i) => (
                    <g key={i} className="group cursor-pointer">
                      <circle 
                        cx={p.x} 
                        cy={p.y} 
                        r="5" 
                        fill="#white" 
                        stroke="#0da461" 
                        strokeWidth="3"
                        className="transition-all hover:r-7"
                      />
                      <circle 
                        cx={p.x} 
                        cy={p.y} 
                        r="12" 
                        fill="transparent" 
                        className="hover:fill-[#0da461]/10 transition-colors"
                      />
                      {/* Tooltip on hover */}
                      <title>{`${ordersByDay[i].date}: ${ordersByDay[i].count} order${ordersByDay[i].count !== 1 ? 's' : ''}`}</title>
                    </g>
                  ))}

                  {/* X Axis Labels */}
                  {ordersByDay.map((d, i) => {
                    const x = paddingX + (i / (ordersByDay.length - 1)) * chartWidth;
                    return (
                      <text 
                        key={i} 
                        x={x} 
                        y={height - 10} 
                        textAnchor="middle" 
                        className="text-[10px] font-medium fill-gray-500"
                      >
                        {d.date}
                      </text>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Sales by Category (Donut Chart) */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-gray-800 text-sm">Sales by Category</h3>
                <p className="text-[10px] text-gray-400 mt-0.5">Top performing categories</p>
              </div>

              {totalCatSales === 0 ? (
                <div className="flex-1 flex items-center justify-center text-xs text-gray-400 py-10">
                  No sales recorded yet.
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center gap-6 py-4">
                  {/* SVG Donut */}
                  <div className="relative w-40 h-40 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      {donutSlices.map((slice, idx) => {
                        // Calculate stroke-dasharray parameters
                        const radius = 35;
                        const circumference = 2 * Math.PI * radius; // ~219.91
                        const strokeLength = (slice.percentage / 100) * circumference;
                        const strokeOffset = circumference - (slice.offset / 100) * circumference;

                        return (
                          <circle
                            key={idx}
                            cx="50"
                            cy="50"
                            r={radius}
                            fill="transparent"
                            stroke={slice.color}
                            strokeWidth="10"
                            strokeDasharray={`${strokeLength} ${circumference}`}
                            strokeDashoffset={strokeOffset}
                            className="transition-all duration-500 hover:stroke-width-12 cursor-pointer"
                          />
                        );
                      })}
                    </svg>
                    {/* Inner label */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-white rounded-full m-[22px] shadow-inner text-center">
                      <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Total Sales</span>
                      <span className="text-xs font-bold text-[#00354B] block mt-0.5">₹{totalCatSales}</span>
                    </div>
                  </div>

                  {/* Donut Legend */}
                  <div className="w-full space-y-2 text-xs">
                    {donutSlices.slice(0, 4).map((slice, idx) => (
                      <div key={idx} className="flex items-center justify-between">
                        <div className="flex items-center gap-2 min-w-0">
                          <span 
                            className="h-2 w-2 rounded-full flex-shrink-0"
                            style={{ backgroundColor: slice.color }}
                          />
                          <span className="text-gray-600 truncate font-medium">{slice.name}</span>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-gray-900 font-bold">₹{slice.sales}</span>
                          <span className="text-gray-400 font-medium">({Math.round(slice.percentage)}%)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboardPage;
