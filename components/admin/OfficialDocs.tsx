import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Eye, Search, Plus } from 'lucide-react';

interface OfficialDoc {
  id: string;
  title: string;
  type: string;
  date: string;
  size: string;
}

export const OfficialDocs: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Mock data for official documents
  const docs: OfficialDoc[] = [
    { id: '1', title: 'القانون الأساسي للكشافة', type: 'قانون', date: '2024-01-15', size: '2.4 MB' },
    { id: '2', title: 'النظام الداخلي للفوج', type: 'نظام', date: '2024-02-20', size: '1.1 MB' },
    { id: '3', title: 'اعتماد الفوج 2024', type: 'اعتماد', date: '2024-03-01', size: '850 KB' },
    { id: '4', title: 'دليل القائد الكشفي', type: 'دليل', date: '2023-11-10', size: '5.6 MB' },
    { id: '5', title: 'استمارة الانخراط', type: 'استمارة', date: '2024-08-01', size: '320 KB' },
  ];

  const filteredDocs = docs.filter(doc => 
    doc.title.includes(searchQuery) || doc.type.includes(searchQuery)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64 min-w-[200px]">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <input 
              type="text" 
              placeholder="بحث في الوثائق..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-xl py-2.5 pr-10 pl-4 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/50 transition-all"
            />
          </div>
        </div>

        <button 
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white px-4 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-violet-500/20 w-full md:w-auto justify-center whitespace-nowrap"
        >
          <Plus size={20} />
          <span>إضافة وثيقة</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocs.map((doc, index) => (
          <motion.div 
            key={doc.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="glass-panel p-5 rounded-2xl border border-white/10 hover:border-violet-500/30 transition-all group flex flex-col"
          >
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400">
                <FileText size={24} />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-white line-clamp-1">{doc.title}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-zinc-400 bg-white/5 px-2 py-0.5 rounded-md">{doc.type}</span>
                  <span className="text-xs text-zinc-500">{doc.size}</span>
                </div>
              </div>
            </div>
            
            <div className="mt-auto pt-4 border-t border-white/5 flex justify-between items-center">
              <span className="text-xs text-zinc-500">{new Date(doc.date).toLocaleDateString('ar-SA')}</span>
              <div className="flex gap-2">
                <button className="p-2 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors" title="عرض">
                  <Eye size={16} />
                </button>
                <button className="p-2 text-zinc-400 hover:text-violet-400 bg-white/5 hover:bg-violet-500/10 rounded-lg transition-colors" title="تحميل">
                  <Download size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
        
        {filteredDocs.length === 0 && (
          <div className="col-span-full text-center py-12 text-zinc-400 glass-panel rounded-2xl border border-white/10">
            <FileText size={48} className="mx-auto mb-4 text-zinc-500/50" />
            <p>لا توجد وثائق تطابق بحثك</p>
          </div>
        )}
      </div>
    </div>
  );
};
