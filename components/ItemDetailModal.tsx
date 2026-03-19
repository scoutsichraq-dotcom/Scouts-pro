import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Package, Tag, Ruler, Palette, Hash, Calendar, DollarSign, MapPin, Info, Copy, Trash2, Edit2, AlertCircle } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Equipment, Uniform, EquipmentStatus } from '../types';

interface Props {
  item: Equipment | Uniform;
  type: 'equipment' | 'uniform';
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

export const ItemDetailModal: React.FC<Props> = ({ item, type, onClose, onEdit, onDelete, onDuplicate }) => {
  const isEquipment = type === 'equipment';
  const equipment = item as Equipment;
  const uniform = item as Uniform;

  const statusColor = isEquipment 
    ? (equipment.status === EquipmentStatus.NEW ? 'text-blue-400 bg-blue-500/10' :
       equipment.status === EquipmentStatus.GOOD ? 'text-emerald-400 bg-emerald-500/10' :
       equipment.status === EquipmentStatus.NEEDS_MAINTENANCE ? 'text-amber-400 bg-amber-500/10' :
       'text-rose-400 bg-rose-500/10')
    : 'text-zinc-400 bg-zinc-500/10';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] flex items-center justify-center p-4 overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="bg-zinc-900/90 border border-white/10 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl relative"
        >
          {/* Header with Background Pattern */}
          <div className="h-40 bg-gradient-to-r from-emerald-600/30 to-blue-600/30 relative overflow-hidden">
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-emerald-500/20 rounded-full blur-3xl mix-blend-screen" />
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl mix-blend-screen" />
            
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors z-10"
            >
              <X size={20} />
            </button>
          </div>

          <div className="px-8 pb-8 -mt-16 relative z-10">
            <div className="flex flex-col md:flex-row gap-8">
              {/* Left Column: Icon & QR */}
              <div className="flex flex-col items-center gap-6">
                <div className={`w-36 h-36 bg-zinc-800 border-4 border-zinc-900 rounded-3xl flex items-center justify-center shadow-2xl relative overflow-hidden`}>
                  <div className={`absolute inset-0 opacity-20 bg-gradient-to-br ${isEquipment ? 'from-emerald-500 to-teal-600' : 'from-blue-500 to-indigo-600'}`} />
                  {isEquipment ? <Package size={72} className="text-emerald-400 relative z-10" /> : <Tag size={72} className="text-blue-400 relative z-10" />}
                </div>
                
                <div className="bg-white p-4 rounded-3xl shadow-2xl transform hover:scale-105 transition-transform duration-300">
                  <QRCodeSVG 
                    value={JSON.stringify({ id: item.id, uniqueId: item.uniqueId, name: item.name })} 
                    size={130}
                    level="H"
                  />
                  <p className="text-[11px] text-zinc-500 text-center mt-3 font-mono font-bold tracking-widest">{item.uniqueId}</p>
                </div>

                <div className="flex flex-col gap-2 w-full">
                  <button 
                    onClick={onEdit}
                    className="flex items-center justify-center gap-2 w-full py-2.5 bg-white/5 hover:bg-blue-500/20 text-blue-400 rounded-xl transition-colors border border-blue-500/20"
                  >
                    <Edit2 size={16} />
                    تعديل
                  </button>
                  <button 
                    onClick={onDuplicate}
                    className="flex items-center justify-center gap-2 w-full py-2.5 bg-white/5 hover:bg-emerald-500/20 text-emerald-400 rounded-xl transition-colors border border-emerald-500/20"
                  >
                    <Copy size={16} />
                    تكرار
                  </button>
                  <button 
                    onClick={onDelete}
                    className="flex items-center justify-center gap-2 w-full py-2.5 bg-white/5 hover:bg-rose-500/20 text-rose-400 rounded-xl transition-colors border border-rose-500/20"
                  >
                    <Trash2 size={16} />
                    حذف
                  </button>
                </div>
              </div>

              {/* Right Column: Details */}
              <div className="flex-1 space-y-8">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${statusColor}`}>
                      {isEquipment ? equipment.status : (uniform.status || 'جديد')}
                    </span>
                    <span className="text-zinc-500 text-sm font-mono">{item.uniqueId}</span>
                  </div>
                  <h2 className="text-4xl font-black text-white">{item.name}</h2>
                  <p className="text-zinc-400 mt-2 flex items-center gap-2">
                    <Tag size={16} />
                    {isEquipment ? equipment.category : uniform.type}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <DetailItem icon={Ruler} label="المقاس" value={item.size || 'غير محدد'} />
                  <DetailItem icon={Palette} label="اللون" value={item.color || 'غير محدد'} />
                  <DetailItem icon={Hash} label="الكمية الإجمالية" value={item.quantity.toString()} />
                  {isEquipment && <DetailItem icon={Package} label="الكمية المتوفرة" value={equipment.availableQuantity.toString()} />}
                  <DetailItem icon={DollarSign} label="السعر" value={`${item.price} د.ج`} />
                  <DetailItem icon={Calendar} label="تاريخ الشراء" value={item.purchaseDate} />
                  <DetailItem icon={MapPin} label="مكان التخزين" value={item.location || 'غير محدد'} />
                  {isEquipment && equipment.serialNumber && <DetailItem icon={Hash} label="الرقم التسلسلي" value={equipment.serialNumber} />}
                </div>

                {item.notes && (
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                    <div className="flex items-center gap-2 text-zinc-400 mb-2">
                      <Info size={16} />
                      <span className="text-sm font-medium">ملاحظات إضافية</span>
                    </div>
                    <p className="text-zinc-300 text-sm leading-relaxed">{item.notes}</p>
                  </div>
                )}

                <div className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                  <AlertCircle className="text-emerald-400" size={20} />
                  <p className="text-sm text-emerald-400">
                    يمكنك استخدام الرمز الفريد أو QR Code لتتبع هذه القطعة في نظام الإعارة والعهدة.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

const DetailItem = ({ icon: Icon, label, value }: { icon: any, label: string, value: string }) => (
  <div className="flex items-start gap-3">
    <div className="p-2 bg-white/5 rounded-lg text-zinc-400">
      <Icon size={18} />
    </div>
    <div>
      <p className="text-xs text-zinc-500 mb-0.5">{label}</p>
      <p className="text-white font-medium">{value}</p>
    </div>
  </div>
);
