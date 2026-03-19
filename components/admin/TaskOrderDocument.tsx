import React, { useRef } from 'react';
import { TaskOrder, AppSettings } from '../../types';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { FileDown, Printer, X } from 'lucide-react';
import { toLatinNumerals } from '../../utils';

interface TaskOrderDocumentProps {
  order: TaskOrder;
  settings: AppSettings;
  onClose: () => void;
}

export const TaskOrderDocument: React.FC<TaskOrderDocumentProps> = ({ order, settings, onClose }) => {
  const documentRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (!documentRef.current) return;
    
    try {
      const dataUrl = await toPng(documentRef.current, { quality: 1, pixelRatio: 3 });
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });
      
      const imgProps = pdf.getImageProperties(dataUrl);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`تكليف_بمهمة_${order.orderNumber}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-y-auto print:bg-white print:p-0">
      <div className="w-full max-w-4xl flex flex-col gap-4 my-8 print:my-0">
        
        {/* Controls - Hidden when printing */}
        <div className="flex justify-between items-center bg-zinc-900 p-4 rounded-2xl border border-white/10 print:hidden sticky top-4 z-10">
          <h2 className="text-white font-bold">معاينة الأمر بمهمة</h2>
          <div className="flex gap-2">
            <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors">
              <Printer size={18} />
              <span>طباعة</span>
            </button>
            <button onClick={handleDownloadPDF} className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl transition-colors shadow-lg shadow-violet-500/20">
              <FileDown size={18} />
              <span>تحميل PDF</span>
            </button>
            <button onClick={onClose} className="p-2 text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors ml-2">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Document Container */}
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden print:shadow-none print:rounded-none">
          <div 
            ref={documentRef}
            className="bg-white w-full p-12 text-black"
            style={{ minHeight: '297mm', width: '210mm', margin: '0 auto' }}
            dir="rtl"
          >
            {/* Header */}
            <div className="flex justify-between items-start border-b-2 border-black pb-6 mb-8">
              <div className="text-center w-1/3">
                <h1 className="font-bold text-lg mb-1">الكشافة الإسلامية الجزائرية</h1>
                <h2 className="font-bold text-md mb-1">القيادة العامة</h2>
                <h3 className="font-bold text-sm">المحافظة الولائية: {settings.groupInfo.governorate}</h3>
                <h3 className="font-bold text-sm">فوج: {settings.groupInfo.name}</h3>
                <p className="text-xs mt-2">رقم الاعتماد: {toLatinNumerals(settings.groupInfo.authNumber)}</p>
              </div>
              <div className="w-1/3 flex justify-center">
                {/* Placeholder for Logo */}
                <div className="w-24 h-24 border-2 border-black rounded-full flex items-center justify-center">
                  <span className="text-xs font-bold">شعار الفوج</span>
                </div>
              </div>
              <div className="text-center w-1/3 flex flex-col items-end">
                <p className="font-bold mb-2">رقم الأمر: {toLatinNumerals(order.orderNumber)}</p>
                <p className="font-bold">التاريخ: {toLatinNumerals(new Date(order.issueDate).toLocaleDateString('ar-SA'))}</p>
              </div>
            </div>

            {/* Title */}
            <div className="text-center mb-12">
              <h1 className="text-3xl font-black underline underline-offset-8 decoration-2">أمر بمهمة</h1>
            </div>

            {/* Content */}
            <div className="space-y-8 text-lg leading-relaxed">
              <p>
                يكلف القائد(ة): <span className="font-bold">{order.assigneeName}</span>
              </p>
              <div className="grid grid-cols-2 gap-4 pr-8">
                <p>الصفة الكشفية: <span className="font-bold">{order.assigneeRole}</span></p>
                <p>تاريخ الميلاد: <span className="font-bold">{toLatinNumerals(order.assigneeDob) || 'غير محدد'}</span></p>
                {order.assigneeIdNumber && <p>رقم بطاقة التعريف: <span className="font-bold">{toLatinNumerals(order.assigneeIdNumber)}</span></p>}
                {order.assigneePhone && <p>رقم الهاتف: <span className="font-bold">{toLatinNumerals(order.assigneePhone)}</span></p>}
              </div>

              <div className="mt-8">
                <p className="font-bold mb-2">بالمهمة التالية:</p>
                <div className="pr-8 space-y-4">
                  <p>الموضوع: <span className="font-bold">{order.subject}</span></p>
                  <p>الوجهة / المكان: <span className="font-bold">{order.destination}</span></p>
                  <p>الفترة: من <span className="font-bold">{toLatinNumerals(new Date(order.startDate).toLocaleDateString('ar-SA'))}</span> إلى <span className="font-bold">{toLatinNumerals(new Date(order.endDate).toLocaleDateString('ar-SA'))}</span></p>
                  
                  {order.description && (
                    <div>
                      <p className="font-bold">التفاصيل:</p>
                      <p className="pr-4 whitespace-pre-wrap">{order.description}</p>
                    </div>
                  )}
                </div>
              </div>

              {(order.escortsCount > 0 || order.transportType || order.transportNumber) && (
                <div className="mt-8">
                  <p className="font-bold mb-2">معلومات إضافية:</p>
                  <div className="pr-8 space-y-2">
                    {order.escortsCount > 0 && <p>عدد المرافقين: <span className="font-bold">{toLatinNumerals(order.escortsCount)}</span></p>}
                    {order.transportType && <p>وسيلة النقل: <span className="font-bold">{order.transportType}</span></p>}
                    {order.transportNumber && <p>رقم وسيلة النقل: <span className="font-bold">{toLatinNumerals(order.transportNumber)}</span></p>}
                  </div>
                </div>
              )}
            </div>

            {/* Signatures */}
            <div className="mt-24 flex justify-between px-12">
              <div className="text-center">
                <p className="font-bold mb-16">توقيع المعني</p>
                <p>........................</p>
              </div>
              <div className="text-center">
                <p className="font-bold mb-16">ختم وتوقيع محافظ الفوج</p>
                <p>........................</p>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-auto pt-12 border-t-2 border-black text-center text-sm">
              <p>الكشافة الإسلامية الجزائرية - جمعية وطنية ذات طابع تربوي تطوعي مستقلة غير سياسية</p>
              <p>معتمدة بقرار رقم 100 المؤرخ في 15/09/1989</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
