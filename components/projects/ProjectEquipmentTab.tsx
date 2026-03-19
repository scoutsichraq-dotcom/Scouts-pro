import React, { useState } from 'react';
import { Project, Equipment, ProjectEquipment } from '../../types';
import { Plus, Trash2, Package, X, Info, AlertCircle, CheckCircle2, Clock, Truck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  project: Project;
  onUpdate: (project: Project) => void;
  equipment: Equipment[];
}

export const ProjectEquipmentTab: React.FC<Props> = ({ project, onUpdate, equipment }) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Partial<ProjectEquipment>>({
    equipmentId: '',
    quantity: 1,
    status: 'محجوز',
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.equipmentId || !formData.quantity) return;

    const newEquipment: ProjectEquipment = {
      ...formData,
      id: `PRJ-EQ-${Date.now()}`,
      projectId: project.id,
    } as ProjectEquipment;
    
    onUpdate({ ...project, equipment: [...project.equipment, newEquipment] });
    setShowForm(false);
    setFormData({ equipmentId: '', quantity: 1, status: 'محجوز', notes: '' });
  };

  const handleDelete = (equipmentId: string) => {
    onUpdate({ ...project, equipment: project.equipment.filter(e => e.id !== equipmentId) });
  };

  const getEquipmentDetails = (equipmentId: string) => {
    return equipment.find(e => e.id === equipmentId);
  };

  const availableEquipment = equipment.filter(e => e.availableQuantity > 0);

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h3 className="text-3xl font-black text-white flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 shadow-inner">
              <Truck size={32} />
            </div>
            العتاد واللوجستيك
          </h3>
          <p className="text-zinc-400 mt-2 mr-16 text-lg">إدارة الموارد والمعدات الخاصة بالمشروع</p>
        </div>

        <motion.button 
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowForm(true)}
          className="relative group overflow-hidden px-8 py-4 rounded-2xl bg-amber-500 text-black font-black flex items-center gap-3 shadow-xl shadow-amber-500/20 transition-all"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-400 group-hover:scale-110 transition-transform duration-500" />
          <Plus size={24} className="relative z-10" />
          <span className="relative z-10">حجز عتاد جديد</span>
        </motion.button>
      </div>

      {/* Equipment Table */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-amber-500/20 to-yellow-500/20 rounded-[2.5rem] blur-2xl opacity-20 group-hover:opacity-40 transition duration-1000" />
        
        <div className="relative bg-black/40 backdrop-blur-xl border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/10">
                  <th className="p-6 text-zinc-400 font-black uppercase tracking-widest text-xs">العتاد والمعدات</th>
                  <th className="p-6 text-zinc-400 font-black uppercase tracking-widest text-xs">الكمية</th>
                  <th className="p-6 text-zinc-400 font-black uppercase tracking-widest text-xs">حالة الحجز</th>
                  <th className="p-6 text-zinc-400 font-black uppercase tracking-widest text-xs">ملاحظات إضافية</th>
                  <th className="p-6 text-zinc-400 font-black uppercase tracking-widest text-xs text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {project.equipment.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-20 text-center">
                      <div className="flex flex-col items-center gap-4 opacity-20">
                        <Package size={80} className="text-zinc-500" />
                        <p className="text-2xl font-black text-zinc-500">لا يوجد عتاد محجوز حالياً</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  project.equipment.map(item => {
                    const eqDetails = getEquipmentDetails(item.equipmentId);
                    return (
                      <motion.tr 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={item.id} 
                        className="group/row hover:bg-white/5 transition-all duration-300"
                      >
                        <td className="p-6">
                          <div className="flex items-center gap-4">
                            <div className="p-3 bg-amber-500/10 rounded-2xl text-amber-400 group-hover/row:scale-110 transition-transform duration-300">
                              <Package size={24} />
                            </div>
                            <div>
                              <p className="text-white font-black text-lg">{eqDetails?.name || 'عتاد غير معروف'}</p>
                              <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">{eqDetails?.category || '-'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-6">
                          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10 text-white font-black">
                            {item.quantity}
                          </div>
                        </td>
                        <td className="p-6">
                          <div className="relative">
                            <select 
                              value={item.status}
                              onChange={(e) => {
                                const updated = project.equipment.map(eq => eq.id === item.id ? {...eq, status: e.target.value as any} : eq);
                                onUpdate({...project, equipment: updated});
                              }}
                              className={`appearance-none pr-10 pl-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest outline-none border-2 transition-all cursor-pointer ${
                                item.status === 'مستلم' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20 hover:border-blue-500/40' : 
                                item.status === 'مرجع' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:border-emerald-500/40' : 
                                'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:border-amber-500/40'
                              }`}
                            >
                              <option value="محجوز">محجوز</option>
                              <option value="مستلم">مستلم</option>
                              <option value="مرجع">مرجع</option>
                            </select>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-60">
                              {item.status === 'مستلم' ? <Clock size={14} /> : 
                               item.status === 'مرجع' ? <CheckCircle2 size={14} /> : 
                               <AlertCircle size={14} />}
                            </div>
                          </div>
                        </td>
                        <td className="p-6">
                          <p className="text-zinc-400 text-sm font-medium leading-relaxed max-w-xs line-clamp-2">
                            {item.notes || <span className="opacity-20 italic">لا توجد ملاحظات</span>}
                          </p>
                        </td>
                        <td className="p-6">
                          <div className="flex justify-center">
                            <motion.button 
                              whileHover={{ scale: 1.2, rotate: 9 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleDelete(item.id)}
                              className="p-3 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-2xl transition-all"
                            >
                              <Trash2 size={20} />
                            </motion.button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Equipment Modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-zinc-900 border border-white/10 rounded-[3rem] w-full max-w-xl overflow-hidden shadow-2xl"
            >
              {/* Modal Header */}
              <div className="p-8 border-b border-white/10 flex justify-between items-center bg-white/5">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400">
                    <Truck size={24} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white">حجز عتاد للمشروع</h3>
                    <p className="text-zinc-400 text-sm font-bold">تأكد من توفر الكمية المطلوبة</p>
                  </div>
                </div>
                <motion.button 
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowForm(false)} 
                  className="p-3 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white rounded-2xl transition-all"
                >
                  <X size={24} />
                </motion.button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-8 space-y-8">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                      <Package size={16} className="text-amber-500" />
                      العتاد المطلوب
                    </label>
                    <select 
                      required 
                      value={formData.equipmentId} 
                      onChange={e => setFormData({...formData, equipmentId: e.target.value})} 
                      className="w-full bg-black/40 border-2 border-white/5 focus:border-amber-500/50 rounded-2xl p-4 text-white font-bold outline-none transition-all appearance-none"
                    >
                      <option value="">اختر العتاد من القائمة...</option>
                      {availableEquipment.map(e => (
                        <option key={e.id} value={e.id} className="bg-zinc-900">
                          {e.name} — ({e.availableQuantity} متوفر حالياً)
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                        <Plus size={16} className="text-amber-500" />
                        الكمية
                      </label>
                      <input 
                        type="number" 
                        required 
                        min="1"
                        value={formData.quantity || ''} 
                        onChange={e => setFormData({...formData, quantity: Number(e.target.value)})} 
                        className="w-full bg-black/40 border-2 border-white/5 focus:border-amber-500/50 rounded-2xl p-4 text-white font-black outline-none transition-all" 
                        placeholder="0"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                        <Clock size={16} className="text-amber-500" />
                        الحالة الأولية
                      </label>
                      <select 
                        value={formData.status} 
                        onChange={e => setFormData({...formData, status: e.target.value as any})} 
                        className="w-full bg-black/40 border-2 border-white/5 focus:border-amber-500/50 rounded-2xl p-4 text-white font-bold outline-none transition-all appearance-none"
                      >
                        <option value="محجوز">محجوز</option>
                        <option value="مستلم">مستلم</option>
                        <option value="مرجع">مرجع</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                      <Info size={16} className="text-amber-500" />
                      ملاحظات لوجستية
                    </label>
                    <textarea 
                      rows={3}
                      value={formData.notes} 
                      onChange={e => setFormData({...formData, notes: e.target.value})} 
                      className="w-full bg-black/40 border-2 border-white/5 focus:border-amber-500/50 rounded-2xl p-4 text-white font-medium outline-none transition-all resize-none" 
                      placeholder="أضف أي ملاحظات حول التسليم أو حالة العتاد..."
                    />
                  </div>
                </div>
                
                <div className="flex justify-end gap-4 pt-4">
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button" 
                    onClick={() => setShowForm(false)} 
                    className="px-8 py-4 rounded-2xl text-zinc-400 hover:text-white font-black transition-all"
                  >
                    إلغاء
                  </motion.button>
                  <motion.button 
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    type="submit" 
                    className="px-10 py-4 rounded-2xl bg-amber-500 text-black font-black shadow-xl shadow-amber-500/20 transition-all"
                  >
                    تأكيد الحجز
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
