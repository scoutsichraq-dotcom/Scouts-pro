
import { jsPDF } from 'jspdf';
import { toPng } from 'html-to-image';
import * as XLSX from 'xlsx-js-style';
import toast from 'react-hot-toast';
import { Member, FinancialTransaction } from '../types';

export const exportToExcel = (data: any[], fileName: string, title: string) => {
  const keys = Object.keys(data[0] || {});
  const colCount = keys.length;

  // Create header rows
  const headerRows = [
    ['الكشافة الإسلامية الجزائرية'],
    ['محافظة البويرة'],
    ['فوج الإشراق عين الترك'],
    [''],
    [title],
    ['تاريخ الإصدار:', new Date().toLocaleDateString('ar-DZ'), ...Array(colCount > 2 ? colCount - 2 : 0).fill('')],
    ['']
  ];
  
  // Convert header rows to worksheet
  const worksheet = XLSX.utils.aoa_to_sheet(headerRows);
  
  // Append data starting from row 8
  XLSX.utils.sheet_add_json(worksheet, data, { origin: 'A8' });
  
  // Set RTL direction for the worksheet
  worksheet['!dir'] = 'rtl';

  // Merges for the header
  worksheet['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: colCount - 1 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: colCount - 1 } },
    { s: { r: 2, c: 0 }, e: { r: 2, c: colCount - 1 } },
    { s: { r: 4, c: 0 }, e: { r: 4, c: colCount - 1 } },
  ];

  // Styling all cells
  const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1:A1');
  for (let R = range.s.r; R <= range.e.r; ++R) {
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cellAddress = { c: C, r: R };
      const cellRef = XLSX.utils.encode_cell(cellAddress);
      if (!worksheet[cellRef]) continue;

      // Base style
      let style: any = {
        font: { name: 'Cairo', sz: 11, color: { rgb: "1F2937" } },
        alignment: { vertical: "center", horizontal: "center", wrapText: true },
        border: {
          top: { style: "thin", color: { rgb: "E2E8F0" } },
          bottom: { style: "thin", color: { rgb: "E2E8F0" } },
          left: { style: "thin", color: { rgb: "E2E8F0" } },
          right: { style: "thin", color: { rgb: "E2E8F0" } }
        }
      };

      // Header rows styling
      if (R === 0) style.font = { name: 'Cairo', sz: 18, bold: true, color: { rgb: "14532D" } };
      if (R === 1) style.font = { name: 'Cairo', sz: 16, bold: true, color: { rgb: "16A34A" } };
      if (R === 2) style.font = { name: 'Cairo', sz: 14, bold: true, color: { rgb: "15803D" } };
      if (R === 4) {
        style.font = { name: 'Cairo', sz: 16, bold: true, color: { rgb: "FFFFFF" } };
        style.fill = { fgColor: { rgb: "16A34A" } };
        style.border = { top: { style: "medium", color: { rgb: "14532D" } }, bottom: { style: "medium", color: { rgb: "14532D" } } };
      }
      if (R === 5) {
        style.font = { name: 'Cairo', sz: 11, bold: true, color: { rgb: "475569" } };
        style.alignment.horizontal = "right";
        style.border = {}; // No border for date row
      }
      
      // Table Headers (Row 7)
      if (R === 7) {
        style.font = { name: 'Cairo', sz: 12, bold: true, color: { rgb: "FFFFFF" } };
        style.fill = { fgColor: { rgb: "166534" } };
        style.border = {
          top: { style: "medium", color: { rgb: "052E16" } },
          bottom: { style: "medium", color: { rgb: "052E16" } },
          left: { style: "thin", color: { rgb: "14532D" } },
          right: { style: "thin", color: { rgb: "14532D" } }
        };
      }

      // Data Rows (Row 8+)
      if (R > 7) {
        style.font = { name: 'Cairo', sz: 11, bold: true, color: { rgb: "1E293B" } };
        if (R % 2 === 0) {
          style.fill = { fgColor: { rgb: "F0FDF4" } }; // Light green alternating
        }
      }

      worksheet[cellRef].s = style;
    }
  }

  // Auto-size columns based on content
  const colWidths = keys.map(key => {
    const maxContentLength = Math.max(
      key.length,
      ...data.map(row => {
        const val = row[key];
        return val ? val.toString().length : 0;
      })
    );
    return { wch: Math.max(maxContentLength + 10, 18) }; // Add padding, min width 18
  });
  worksheet['!cols'] = colWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'البيانات');
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};

export const exportMembersToExcel = (members: Member[]) => {
  const data = members.map(m => ({
    'رقم العضوية': m.membershipId,
    'الاسم الكامل': m.fullName,
    'الوحدة': m.unit || 'غير محدد',
    'الطليعة': m.patrol || 'غير محدد',
    'الرتبة': m.rank || 'غير محدد',
    'تاريخ الميلاد': m.dob,
    'فصيلة الدم': m.bloodType,
    'الحالة': m.status,
    'التأمين': m.isInsurancePaid ? 'خالص' : 'غير خالص',
    'الاشتراك': m.isSubscriptionPaid ? 'خالص' : 'غير خالص',
  }));
  exportToExcel(data, 'قائمة_الأعضاء_الكشافة', 'قائمة أعضاء الكشافة');
};

export const exportNominalListToExcel = (members: Member[], title: string) => {
  const data = members.map(m => ({
    'الاسم الكامل': m.fullName,
    'تاريخ الميلاد': m.dob,
    'الوحدة': m.unit || 'غير محدد',
    'رقم العضوية': m.membershipId || 'غير متوفر',
    'ملاحظة': '....................'
  }));
  exportToExcel(data, title.replace(/ /g, '_'), title);
};

export const exportNominalListToPDF = async (members: Member[], title: string) => {
  const headers = ['الاسم الكامل', 'تاريخ الميلاد', 'الوحدة', 'رقم العضوية', 'ملاحظة'];
  const rows = members.map(m => [
    m.fullName,
    m.dob,
    m.unit || 'غير محدد',
    m.membershipId || 'غير متوفر',
    '....................'
  ]);
  await exportToPDF(title, headers, rows, title.replace(/ /g, '_'));
};

export const exportFinancesToExcel = (transactions: FinancialTransaction[]) => {
  const data = transactions.map(t => ({
    'التاريخ': t.date,
    'الاسم': t.memberName,
    'النوع': t.type,
    'المبلغ': t.amount,
    'الوجهة': t.destination,
    'المرجع': t.reference,
  }));
  exportToExcel(data, 'التقرير_المالي_الكشفي', 'التقرير المالي الكشفي');
};

export const exportToPDF = async (title: string, headers: string[], rows: any[][], fileName: string) => {
  // Ensure Cairo font is loaded
  if (!document.getElementById('cairo-font')) {
    const link = document.createElement('link');
    link.id = 'cairo-font';
    link.href = 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  
  // Wait for fonts to load, but don't hang forever (max 2 seconds)
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise(resolve => setTimeout(resolve, 2000))
    ]);
  } catch (e) {
    console.warn('Font loading timeout or error', e);
  }

  const ROWS_PER_PAGE = 22;
  const chunks = [];
  for (let i = 0; i < rows.length; i += ROWS_PER_PAGE) {
    chunks.push(rows.slice(i, i + ROWS_PER_PAGE));
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();

  // Create a hidden container for rendering HTML
  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.top = '0';
  container.style.width = '794px'; 
  container.style.backgroundColor = '#ffffff';
  document.body.appendChild(container);

  try {
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const isFirstPage = i === 0;

      // Build HTML content with inline styles for perfect Arabic rendering and styling
      const html = `
        <div id="pdf-page-${i}" style="direction: rtl; font-family: 'Cairo', sans-serif; width: 794px; min-height: 1123px; padding: 40px; background-color: #ffffff; color: #000000; position: relative; box-sizing: border-box;">
          <!-- Decorative Top Border -->
          <div style="position: absolute; top: 0; left: 0; right: 0; height: 10px; background: linear-gradient(90deg, #16a34a, #15803d, #14532d, #16a34a);"></div>
          
          ${isFirstPage ? `
          <!-- Header Section -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #e2e8f0; position: relative;">
            <!-- Right Logo -->
            <div style="width: 90px; height: 90px; border-radius: 50%; background: #ffffff; border: 3px solid #16a34a; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 6px -1px rgba(22, 163, 74, 0.1);">
              <svg xmlns="http://www.w3.org/2000/svg" width="45" height="45" viewBox="0 0 24 24" fill="none" stroke="#15803d" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><circle cx="12" cy="10" r="3"/></svg>
            </div>
            
            <!-- Center Text -->
            <div style="text-align: center; flex: 1; padding: 0 15px;">
              <h1 style="color: #000000; margin: 0 0 5px 0; font-size: 28px; font-weight: 900; letter-spacing: 0.5px;">الكشافة الإسلامية الجزائرية</h1>
              <h2 style="color: #16a34a; margin: 0 0 5px 0; font-size: 20px; font-weight: 700;">محافظة البويرة</h2>
              <h3 style="color: #15803d; margin: 0 0 20px 0; font-size: 18px; font-weight: 600;">فوج الإشراق عين الترك</h3>
              <div style="display: inline-block; background: #16a34a; color: white; padding: 8px 30px; border-radius: 30px; font-size: 18px; font-weight: 800; border: 2px solid #15803d;">
                ${title}
              </div>
            </div>

            <!-- Left Logo -->
            <div style="width: 90px; height: 90px; border-radius: 50%; background: #ffffff; border: 3px solid #16a34a; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 6px -1px rgba(22, 163, 74, 0.1);">
              <svg xmlns="http://www.w3.org/2000/svg" width="45" height="45" viewBox="0 0 24 24" fill="none" stroke="#15803d" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 15V8"/><path d="M9 11l3-3 3 3"/></svg>
            </div>
          </div>
          
          <!-- Meta Info -->
          <div style="margin-bottom: 20px; display: flex; justify-content: space-between; color: #000000; font-size: 14px; font-weight: 700; background-color: #f8fafc; padding: 12px 20px; border-radius: 8px; border: 1px solid #e2e8f0; border-right: 4px solid #16a34a;">
            <span>تاريخ الإصدار: <span>${new Date().toLocaleDateString('ar-DZ')}</span></span>
            <span>الوقت: <span>${new Date().toLocaleTimeString('ar-DZ')}</span></span>
          </div>
          ` : `
          <div style="margin-bottom: 20px; text-align: center; color: #16a34a; font-size: 18px; font-weight: 800; border-bottom: 2px solid #e2e8f0; padding-bottom: 15px;">
            ${title} - تابع (صفحة ${i + 1} من ${chunks.length})
          </div>
          `}
          
          <!-- Table -->
          <div style="border-radius: 8px; overflow: hidden; border: 1px solid #cbd5e1;">
            <table style="width: 100%; border-collapse: collapse; font-size: 13px; background: white;">
              <thead>
                <tr>
                  ${headers.map(h => `<th style="background: #166534; color: white; padding: 12px 10px; text-align: center; font-weight: 800; border-bottom: 3px solid #052e16;">${h}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${chunk.map((row, rowIndex) => `
                  <tr style="background-color: ${rowIndex % 2 === 0 ? '#f8fafc' : '#ffffff'}; border-bottom: 1px solid #e2e8f0;">
                    ${row.map(cell => `<td style="padding: 12px 10px; text-align: center; color: #000000; font-weight: 600; border-left: 1px solid #e2e8f0;">${cell}</td>`).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          
          <!-- Footer -->
          <div style="position: absolute; bottom: 40px; left: 40px; right: 40px; text-align: center; color: #000000; font-size: 12px; border-top: 1px solid #cbd5e1; padding-top: 15px; font-weight: 600;">
            <p style="margin: 0;">تم إنشاء هذا التقرير آلياً عبر نظام إدارة الكشافة (Scouts Pro) - جميع الحقوق محفوظة &copy; ${new Date().getFullYear()}</p>
            <p style="margin: 5px 0 0 0; color: #64748b;">صفحة ${i + 1} من ${chunks.length}</p>
          </div>
          
          <!-- Decorative Bottom Border -->
          <div style="position: absolute; bottom: 0; left: 0; right: 0; height: 8px; background: linear-gradient(90deg, #16a34a, #15803d, #14532d, #16a34a);"></div>
        </div>
      `;

      container.innerHTML = html;

      // Wait for the browser to apply styles and layout
      await new Promise(resolve => setTimeout(resolve, 150));

      const pageElement = document.getElementById(`pdf-page-${i}`);
      if (!pageElement) continue;

      // Render the HTML to canvas using html-to-image for perfect Arabic shaping
      const imgData = await toPng(pageElement, { 
        quality: 1,
        pixelRatio: 2, // High resolution
        backgroundColor: '#ffffff',
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left'
        }
      });
      
      if (i > 0) {
        pdf.addPage();
      }

      // Calculate image dimensions to fit A4 perfectly
      const imgProps = pdf.getImageProperties(imgData);
      const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;

      // Add image to PDF
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, Math.min(imgHeight, pdfHeight));
    }
    
    // Save PDF
    pdf.save(`${fileName}.pdf`);
    toast.success('تم تصدير ملف PDF بنجاح');
  } catch (error) {
    console.error('Error generating PDF:', error);
    toast.error('حدث خطأ أثناء تصدير ملف PDF. يرجى المحاولة مرة أخرى.');
  } finally {
    // Clean up
    document.body.removeChild(container);
  }
};

export const exportMembersToPDF = async (members: Member[]) => {
  const headers = ['رقم العضوية', 'الاسم الكامل', 'الوحدة', 'الحالة', 'التأمين', 'الاشتراك'];
  const rows = members.map(m => [
    m.membershipId,
    m.fullName,
    m.unit || '-',
    m.status,
    m.isInsurancePaid ? 'خالص' : 'غير خالص',
    m.isSubscriptionPaid ? 'خالص' : 'غير خالص',
  ]);
  await exportToPDF('قائمة أعضاء الكشافة', headers, rows, 'قائمة_الأعضاء_الكشافة');
};

export const exportFinancesToPDF = async (transactions: FinancialTransaction[]) => {
  const headers = ['التاريخ', 'الاسم', 'النوع', 'المبلغ', 'الوجهة', 'المرجع'];
  const rows = transactions.map(t => [
    t.date,
    t.memberName,
    t.type,
    t.amount,
    t.destination,
    t.reference,
  ]);
  await exportToPDF('التقرير المالي الكشفي', headers, rows, 'التقرير_المالي_الكشفي');
};
