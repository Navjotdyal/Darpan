import React, { useState } from 'react';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import { FileText, FileSpreadsheet, Download } from 'lucide-react';

const ReportGenerator = () => {
  const [loading, setLoading] = useState(false);

  const generatePDFReport = async () => {
    setLoading(true);
    try {
      const pdf = new jsPDF();
      pdf.setFontSize(20);
      pdf.text('DARPAN - Environmental Report', 20, 20);
      pdf.setFontSize(12);
      pdf.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 30);

      // Add sample content
      pdf.text('Key Metrics:', 20, 50);
      pdf.setFontSize(10);
      pdf.text('• Total Carbon Emissions: 1,250 tCO2e', 20, 60);
      pdf.text('• Fuel Consumption: 500 MT', 20, 70);
      pdf.text('• Energy Usage: 2,500 MWh', 20, 80);

      pdf.save('DARPAN_Report.pdf');
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateExcelReport = async () => {
    setLoading(true);
    try {
      const workbook = XLSX.utils.book_new();
      const data = [
        ['Metric', 'Value', 'Unit'],
        ['Carbon Emissions', 1250, 'tCO2e'],
        ['Fuel Consumption', 500, 'MT'],
        ['Energy Usage', 2500, 'MWh'],
      ];
      const worksheet = XLSX.utils.aoa_to_sheet(data);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Report');
      XLSX.writeFile(workbook, 'DARPAN_Report.xlsx');
    } catch (error) {
      console.error('Error generating Excel:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface/60 border border-border/50 rounded-xl p-6 backdrop-blur-sm h-full flex flex-col">
      <div className="flex items-center gap-2 mb-6">
        <Download className="text-secondary" size={24} />
        <h2 className="text-lg font-semibold text-textMain">Generate Reports</h2>
      </div>

      <div className="flex-1 flex flex-col justify-center space-y-4">
        <button
          onClick={generatePDFReport}
          disabled={loading}
          className="w-full group relative overflow-hidden bg-surface border border-border/50 p-4 rounded-lg hover:border-secondary/50 transition-all flex items-center justify-between"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-secondary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="flex items-center gap-3 relative z-10">
            <div className="p-2 bg-red-500/10 rounded-lg text-red-400 group-hover:text-red-300 transition-colors">
              <FileText size={24} />
            </div>
            <div className="text-left">
              <div className="text-textMain font-medium">Compliance Report</div>
              <div className="text-textMuted text-xs mt-1">Download as PDF</div>
            </div>
          </div>
          <Download size={18} className="text-textMuted group-hover:text-secondary transition-colors relative z-10" />
        </button>

        <button
          onClick={generateExcelReport}
          disabled={loading}
          className="w-full group relative overflow-hidden bg-surface border border-border/50 p-4 rounded-lg hover:border-accent/50 transition-all flex items-center justify-between"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-accent/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="flex items-center gap-3 relative z-10">
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400 group-hover:text-emerald-300 transition-colors">
              <FileSpreadsheet size={24} />
            </div>
            <div className="text-left">
              <div className="text-textMain font-medium">Raw Data Export</div>
              <div className="text-textMuted text-xs mt-1">Download as Excel</div>
            </div>
          </div>
          <Download size={18} className="text-textMuted group-hover:text-accent transition-colors relative z-10" />
        </button>
      </div>
    </div>
  );
};

export default ReportGenerator;
