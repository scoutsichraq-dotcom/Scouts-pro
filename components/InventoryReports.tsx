import React from 'react';
import { Equipment, Uniform, MaintenanceRecord } from '../types';
import { FileText, Download, Printer, AlertTriangle } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

interface Props {
  equipment: Equipment[];
  uniforms: Uniform[];
  maintenanceRecords: MaintenanceRecord[];
}

export const InventoryReports: React.FC<Props> = ({ equipment, uniforms, maintenanceRecords }) => {
  
  // Calculate stats
  const totalEquipmentValue = equipment.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
  const totalUniformValue = uniforms.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
  const totalMaintenanceCost = maintenanceRecords.reduce((acc, curr) => acc + curr.cost, 0);
  
  const equipmentStatusData = [
    { name: 'جديد', value: equipment.filter(e => e.status === 'جديد').length, color: '#3b82f6' },
    { name: 'جيد', value: equipment.filter(e => e.status === 'جيد').length, color: '#10b981' },
    { name: 'يحتاج صيانة', value: equipment.filter(e => e.status === 'يحتاج صيانة').length, color: '#f59e0b' },
    { name: 'تالف', value: equipment.filter(e => e.status === 'تالف').length, color: '#f43f5e' },
  ].filter(d => d.value > 0);

  const categoryData = equipment.reduce((acc, curr) => {
    const existing = acc.find(x => x.name === curr.category);
    if (existing) existing.value += curr.quantity;
    else acc.push({ name: curr.category, value: curr.quantity });
    return acc;
  }, [] as {name: string, value: number}[]);

  const lowStockEquipment = equipment.filter(e => e.availableQuantity <= 2 && e.quantity > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-black text-white flex items-center gap-3">
          <div className="p-2 bg-emerald-500/20 rounded-xl border border-emerald-500/30">
            <FileText className="text-emerald-400" size={24} />
          </div>
          تقارير المخزون والمالية
        </h2>
        <div className="flex gap-2">
          <button className="bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all duration-300 font-medium">
            <Printer size={18} />
            طباعة التقرير
          </button>
          <button className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all duration-300 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:scale-105 font-bold">
            <Download size={18} />
            تصدير PDF
          </button>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
          <h3 className="text-zinc-400 text-sm font-medium mb-1">قيمة العتاد الكشفي</h3>
          <p className="text-2xl font-black text-white">{totalEquipmentValue.toLocaleString()} د.ج</p>
        </div>
        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
          <h3 className="text-zinc-400 text-sm font-medium mb-1">قيمة اللباس الكشفي</h3>
          <p className="text-2xl font-black text-white">{totalUniformValue.toLocaleString()} د.ج</p>
        </div>
        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
          <h3 className="text-zinc-400 text-sm font-medium mb-1">إجمالي تكاليف الصيانة</h3>
          <p className="text-2xl font-black text-rose-400">{totalMaintenanceCost.toLocaleString()} د.ج</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Charts */}
        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-6">حالة العتاد الكشفي</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={equipmentStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {equipmentStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '0.5rem', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-6">توزيع العتاد حسب الفئة</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis dataKey="name" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: '#27272a' }}
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '0.5rem', color: '#fff' }}
                />
                <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alerts */}
        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl lg:col-span-2">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="text-amber-400" />
            تنبيهات المخزون
          </h3>
          <div className="space-y-3">
            {lowStockEquipment.length === 0 ? (
              <p className="text-zinc-400 text-sm">لا توجد تنبيهات حالياً. المخزون في حالة جيدة.</p>
            ) : (
              lowStockEquipment.map(item => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                    <span className="text-white font-medium">{item.name}</span>
                  </div>
                  <span className="text-amber-400 text-sm font-bold">
                    متبقي {item.availableQuantity} فقط من أصل {item.quantity}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
