import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line,
  PieChart, Pie, Cell 
} from 'recharts';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalTransactions: 0,
    ethVolume: 0,
    totalUsers: 0
  });
  
  const [txStatusData, setTxStatusData] = useState([]);
  const [userRoleData, setUserRoleData] = useState([]); 
  
  // 🚀 2 STATE REAL-DATA CHO DOANH THU
  const [dailyRevenueData, setDailyRevenueData] = useState([]); 
  const [monthlyRevenueData, setMonthlyRevenueData] = useState([]); 

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // GỌI ĐỒNG THỜI TẤT CẢ CÁC API THẬT
        const [productsRes, txRes, usersRes, dailyRevRes, monthlyRevRes] = await Promise.all([
          axios.get('http://127.0.0.1:8000/products'),
          axios.get('http://127.0.0.1:8000/admin/transactions'),
          axios.get('http://127.0.0.1:8000/admin/users'),
          axios.get('http://127.0.0.1:8000/admin/revenue/daily'),     // API ngày thật
          axios.get('http://127.0.0.1:8000/admin/revenue/monthly')   // API tháng thật
        ]);

        const products = productsRes.data;
        const transactions = txRes.data;
        const users = usersRes.data;
        
        // Nạp dữ liệu vào biểu đồ
        setDailyRevenueData(dailyRevRes.data);
        setMonthlyRevenueData(monthlyRevRes.data);

        // 1. Tính toán số liệu thống kê
        let completedCount = 0;
        let pendingCount = 0;
        let fundedCount = 0;

        // Tổng doanh thu cộng dồn từ data thật theo tháng
        const totalVolume = monthlyRevRes.data.reduce((sum, item) => sum + item.eth, 0);

        transactions.forEach(tx => {
          if (tx.status === 'completed') {
            completedCount++;
          } else if (tx.status === 'pending') {
            pendingCount++;
          } else {
            fundedCount++;
          }
        });

        setStats({
          totalProducts: products.length,
          totalTransactions: transactions.length,
          ethVolume: totalVolume.toFixed(4), 
          totalUsers: users.length
        });

        setTxStatusData([
          { name: 'Chờ xử lý', count: pendingCount, fill: '#f59e0b' },
          { name: 'Đang giao', count: fundedCount, fill: '#3b82f6' },
          { name: 'Hoàn tất', count: completedCount, fill: '#10b981' }
        ]);

        // 2. Phân bổ User
        const adminCount = users.filter(u => u.role === 'admin').length;
        const customerCount = users.length - adminCount;

        setUserRoleData([
          { name: 'Khách hàng (User)', value: customerCount, color: '#3b82f6' },
          { name: 'Quản trị (Admin)', value: adminCount, color: '#8b5cf6' }      
        ]);

      } catch (error) {
        console.error("Lỗi khi kéo dữ liệu Dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-4">
         <div className="w-8 h-8 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
         <div className="text-lg font-bold text-slate-500">Đang tổng hợp dữ liệu từ hệ thống...</div>
      </div>
    );
  }

  const statCards = [
    { title: "Tổng Sản phẩm", value: stats.totalProducts, icon: "📦", color: "bg-blue-50 text-blue-600" },
    { title: "Tổng Giao dịch", value: stats.totalTransactions, icon: "⏳", color: "bg-yellow-50 text-yellow-600" },
    { title: "Doanh thu (ETH)", value: stats.ethVolume, icon: "💎", color: "bg-green-50 text-green-600" },
    { title: "Tổng Người dùng", value: stats.totalUsers, icon: "👥", color: "bg-purple-50 text-purple-600" },
  ];

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Bảng điều khiển Trung tâm</h2>
      
      {/* KHỐI 1: 4 THẺ THỐNG KÊ */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center justify-between hover:shadow-md transition-shadow">
            <div>
              <p className="text-sm font-bold text-gray-400 mb-1 uppercase tracking-wider">{stat.title}</p>
              <h3 className="text-3xl font-black text-gray-800">{stat.value}</h3>
            </div>
            <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-3xl shadow-inner ${stat.color}`}>
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      {/* 🚀 KHỐI 2: HAI BIỂU ĐỒ DOANH THU ĐỨNG CẠNH NHAU (NGÀY & THÁNG) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* BIỂU ĐỒ DOANH THU THEO NGÀY */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
            📅 Doanh thu ETH theo Ngày
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyRevenueData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} dx={-10} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  cursor={{ stroke: '#cbd5e1', strokeWidth: 2, strokeDasharray: '5 5' }}
                />
                <Line type="monotone" dataKey="eth" name="ETH Đã chốt" stroke="#10b981" strokeWidth={4} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* BIỂU ĐỒ DOANH THU THEO THÁNG */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
            📈 Doanh thu ETH theo Tháng
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyRevenueData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} dx={-10} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  cursor={{ stroke: '#cbd5e1', strokeWidth: 2, strokeDasharray: '5 5' }}
                />
                <Line type="monotone" dataKey="eth" name="ETH Đã chốt" stroke="#3b82f6" strokeWidth={4} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* KHỐI 3: PHÂN BỔ TRẠNG THÁI & CƠ CẤU NGƯỜI DÙNG */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* BIỂU ĐỒ CỘT: TRẠNG THÁI ĐƠN HÀNG */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
            📊 Phân bổ Trạng thái Giao dịch
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={txStatusData} barSize={40}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} dx={-10} allowDecimals={false} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
                <Bar dataKey="count" name="Số lượng đơn" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* BIỂU ĐỒ TRÒN: CƠ CẤU USER */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col">
          <h3 className="text-lg font-bold text-gray-800 mb-2 flex items-center gap-2">
            🍩 Cơ cấu Người dùng
          </h3>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={userRoleData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70} 
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {userRoleData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  itemStyle={{ fontWeight: 'bold' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
      
    </div>
  );
}