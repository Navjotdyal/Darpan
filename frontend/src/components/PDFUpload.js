import React, { useState } from 'react';
import { upload } from '../api/api';
import { UploadCloud, File, CheckCircle, AlertCircle } from 'lucide-react';

const PDFUpload = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFile(e.target.files[0]);
      setMessage('');
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage('Please select a PDF file');
      return;
    }

    try {
      setLoading(true);
      await upload.uploadPDF(file);
      setMessage('PDF uploaded and processed successfully!');
      setFile(null);
      if (onUploadSuccess) onUploadSuccess();
    } catch (error) {
      setMessage(`Error: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface/60 border border-border/50 rounded-xl p-6 backdrop-blur-sm h-full flex flex-col">
      <div className="flex items-center gap-2 mb-6">
        <UploadCloud className="text-primary" size={24} />
        <h2 className="text-lg font-semibold text-textMain">Ingest Reports</h2>
      </div>

      <div className="flex-1 flex flex-col justify-center">
        <div className="border-2 border-dashed border-border hover:border-primary/50 transition-colors bg-surface/30 rounded-lg p-8 text-center group cursor-pointer relative">
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            id="pdf-input"
          />
          <div className="flex flex-col items-center justify-center space-y-3 pointer-events-none">
            {file ? (
              <>
                <div className="p-3 bg-primary/10 rounded-full">
                  <File className="text-primary" size={32} />
                </div>
                <div className="text-textMain font-medium">{file.name}</div>
                <div className="text-textMuted text-sm">Ready to upload</div>
              </>
            ) : (
              <>
                <div className="p-3 bg-border/30 rounded-full group-hover:bg-primary/10 transition-colors">
                  <UploadCloud className="text-textMuted group-hover:text-primary transition-colors" size={32} />
                </div>
                <div className="text-textMuted group-hover:text-textMain transition-colors">
                  Click to select PDF or drag and drop
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={handleUpload}
        disabled={!file || loading}
        className="mt-6 w-full bg-primary text-background font-semibold py-3 rounded-lg hover:bg-primary/90 disabled:bg-surface disabled:text-textMuted disabled:border disabled:border-border/50 transition-all shadow-[0_0_15px_rgba(0,229,255,0.3)] disabled:shadow-none flex justify-center items-center gap-2"
      >
        {loading ? (
          <>
            <div className="w-5 h-5 border-2 border-background border-t-transparent rounded-full animate-spin"></div>
            Processing...
          </>
        ) : (
          'Process Document'
        )}
      </button>

      {message && (
        <div className={`mt-4 p-3 rounded-md flex items-center gap-2 text-sm ${
          message.includes('Error') 
            ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
        }`}>
          {message.includes('Error') ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
          {message}
        </div>
      )}
    </div>
  );
};

export default PDFUpload;
