"use client";

// src/app/(routes)/admin/AdminDashboardClient.tsx
import React from "react";
import { 
  FiTrendingUp, FiUsers, FiPackage, FiDollarSign,
  FiAlertCircle, FiClock, FiBarChart2,
  FiShoppingCart, FiActivity, FiPercent, FiRepeat
} from 'react-icons/fi';

const AdminDashboardClient = () => {
    // Stats Data
    const stats = [
      { name: 'Total Sales', value: '$24,780', icon: FiTrendingUp, change: '+12.5%', changeType: 'increase' },
      { name: 'Total Users', value: '1,458', icon: FiUsers, change: '+8.2%', changeType: 'increase' },
      { name: 'Products', value: '324', icon: FiPackage, change: '+5.1%', changeType: 'increase' },
      { name: 'Revenue', value: '$48,562', icon: FiDollarSign, change: '+18.3%', changeType: 'increase' },
      // Added KPIs for better management insights
      { name: 'Orders Today', value: '148', icon: FiShoppingCart, change: '+3.1%', changeType: 'increase' },
      { name: 'Avg Order Value', value: '$76.45', icon: FiDollarSign, change: '+1.8%', changeType: 'increase' },
      { name: 'Conversion Rate', value: '2.4%', icon: FiActivity, change: '+0.3%', changeType: 'increase' },
      { name: 'Refund Rate', value: '0.6%', icon: FiPercent, change: '-0.1%', changeType: 'decrease' },
    ];
  
    // Recent Orders
    const recentOrders = [
      { id: '#ORD-001', customer: 'John Doe', amount: '$129.99', status: 'Completed' },
      { id: '#ORD-002', customer: 'Jane Smith', amount: '$89.50', status: 'Processing' },
      { id: '#ORD-003', customer: 'Robert Johnson', amount: '$210.00', status: 'Shipped' },
    ];
  
    // Quick Stats
    const quickStats = [
      { name: 'Pending Orders', value: '12', icon: FiClock, color: 'text-yellow-500 bg-yellow-100' },
      { name: 'Low Stock Items', value: '8', icon: FiAlertCircle, color: 'text-red-500 bg-red-100' },
      { name: 'New Customers', value: '24', icon: FiUsers, color: 'text-blue-500 bg-blue-100' },
      // Added quick operational stats
      { name: 'Returned Items', value: '5', icon: FiRepeat, color: 'text-purple-600 bg-purple-100' },
      { name: 'Avg Fulfillment Time', value: '1.8d', icon: FiClock, color: 'text-indigo-600 bg-indigo-100' },
    ];

    // Trends (sample data)
    const salesTrend = [20, 24, 22, 28, 30, 27, 34];
    const ordersTrend = [60, 72, 68, 80, 78, 85, 90];

    // Tiny sparkline component using inline SVG (no external deps)
    const Sparkline: React.FC<{ data: number[]; stroke?: string; fill?: string }> = ({ data, stroke = '#4f46e5', fill }) => {
      const width = 280;
      const height = 80;
      const max = Math.max(...data);
      const min = Math.min(...data);
      const range = Math.max(1, max - min);
      const stepX = data.length > 1 ? width / (data.length - 1) : width;
      const points = data.map((d, i) => {
        const x = i * stepX;
        const y = height - ((d - min) / range) * height;
        return `${x},${y}`;
      });
      const pathD = 'M ' + points.join(' L ');
      const areaD = `M 0,${height} L ${points.join(' L ')} L ${width},${height} Z`;
      return (
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-24" preserveAspectRatio="none">
          {fill && <path d={areaD} fill={fill} opacity={0.15} />}
          <path d={pathD} fill="none" stroke={stroke} strokeWidth={2} />
        </svg>
      );
    };
  
    return (
      <div className="space-y-6">
        <div className="flex flex-col justify-between md:flex-row md:items-center">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
          <div className="flex items-center mt-4 space-x-2 md:mt-0">
            <select className="px-3 py-2 text-sm text-gray-500 bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option>This Week</option>
              <option>This Month</option>
              <option>This Year</option>
            </select>
            <button className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
              <FiBarChart2 className="w-4 h-4 mr-2" />
              Generate Report
            </button>
          </div>
        </div>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.name} className="p-5 bg-white rounded-lg shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                  <div className="flex items-baseline">
                    <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                    <span className={`ml-2 text-sm font-medium ${stat.changeType === 'increase' ? 'text-green-600' : 'text-red-600'}`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
                <div className="p-3 rounded-full bg-indigo-100 text-indigo-600">
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Stats - compact stats bar */}
        <div className="p-3 bg-white rounded-lg shadow">
          <h2 className="mb-2 text-xs font-semibold tracking-wide uppercase text-gray-500">Quick Stats</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 border border-gray-200 rounded-md overflow-hidden divide-x divide-gray-200">
            {quickStats.map((stat) => (
              <div key={stat.name} className="flex items-center justify-between px-3 py-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`inline-flex p-1.5 rounded-full ${stat.color}`}>
                    <stat.icon className="w-4 h-4" />
                  </span>
                  <p className="text-xs font-medium text-gray-600 leading-4 truncate">{stat.name}</p>
                </div>
                <p className="text-sm font-semibold text-gray-900 leading-5 ml-2">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Graphs */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="p-6 bg-white rounded-lg shadow">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-medium text-gray-900">Sales Trend</h2>
              <span className="text-sm text-green-600 font-medium">+12% WoW</span>
            </div>
            <Sparkline data={salesTrend} stroke="#4f46e5" fill="#6366f1" />
            <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
              <span>7d</span>
              <span>Today</span>
            </div>
          </div>
          <div className="p-6 bg-white rounded-lg shadow">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-medium text-gray-900">Orders Trend</h2>
              <span className="text-sm text-green-600 font-medium">+6% WoW</span>
            </div>
            <Sparkline data={ordersTrend} stroke="#10b981" fill="#34d399" />
            <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
              <span>7d</span>
              <span>Today</span>
            </div>
          </div>
        </div>
  
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Recent Orders */}
          <div className="lg:col-span-2">
            <div className="p-6 bg-white rounded-lg shadow">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-gray-900">Recent Orders</h2>
                <button className="text-sm text-indigo-600 hover:text-indigo-800">View All</button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Order ID</th>
                      <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Customer</th>
                      <th className="px-6 py-3 text-xs font-medium tracking-wider text-right text-gray-500 uppercase">Amount</th>
                      <th className="px-6 py-3 text-xs font-medium tracking-wider text-right text-gray-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900 whitespace-nowrap">{order.id}</td>
                        <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">{order.customer}</td>
                        <td className="px-6 py-4 text-sm text-right text-gray-500 whitespace-nowrap">{order.amount}</td>
                        <td className="px-6 py-4 text-sm text-right whitespace-nowrap">
                          <span className={`inline-flex px-2 text-xs font-semibold leading-5 rounded-full ${
                            order.status === 'Completed' ? 'bg-green-100 text-green-800' :
                            order.status === 'Processing' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
  
          {/* Right column */}
          <div className="space-y-6">
            <div className="p-6 bg-white rounded-lg shadow">
              <h2 className="mb-4 text-lg font-medium text-gray-900">Recent Activity</h2>
              <div className="space-y-4">
                {[1, 2].map((item) => (
                  <div key={item} className="flex items-start">
                    <div className="flex-shrink-0 w-10 h-10 bg-gray-200 rounded-full"></div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">New order received</p>
                      <p className="text-xs text-gray-500">2 hours ago</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
export default AdminDashboardClient;
