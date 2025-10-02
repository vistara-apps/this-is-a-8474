import React, { useState } from 'react';
import { Modal } from './Modal';
import { exportToJSON, exportToTXT } from '../utils/exportUtils';
import { Download, FileText, Code } from 'lucide-react';

export const ExportModal = ({ isOpen, onClose, tasks }) => {
  const [exporting, setExporting] = useState(false);
  const [lastExport, setLastExport] = useState(null);

  const handleExport = async (format) => {
    setExporting(true);
    try {
      let filename;
      if (format === 'json') {
        filename = exportToJSON(tasks);
      } else {
        filename = exportToTXT(tasks);
      }
      setLastExport({ format, filename, timestamp: new Date() });
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setExporting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Export Tasks">
      <div className="space-y-4">
        <p className="text-text-muted">
          Export your tasks to save a backup or share with other devices.
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => handleExport('json')}
            disabled={exporting}
            className="flex items-center gap-3 p-4 border border-border rounded-lg hover:border-primary hover:shadow-card transition-all duration-200 disabled:opacity-50"
          >
            <Code size={24} className="text-primary" />
            <div className="text-left">
              <h3 className="font-medium text-text">JSON Format</h3>
              <p className="text-sm text-text-muted">Full data with metadata</p>
            </div>
          </button>
          
          <button
            onClick={() => handleExport('txt')}
            disabled={exporting}
            className="flex items-center gap-3 p-4 border border-border rounded-lg hover:border-primary hover:shadow-card transition-all duration-200 disabled:opacity-50"
          >
            <FileText size={24} className="text-primary" />
            <div className="text-left">
              <h3 className="font-medium text-text">Text Format</h3>
              <p className="text-sm text-text-muted">Simple checklist format</p>
            </div>
          </button>
        </div>

        {lastExport && (
          <div className="p-3 bg-success/10 border border-success/20 rounded-lg">
            <div className="flex items-center gap-2 text-success">
              <Download size={16} />
              <span className="text-sm font-medium">
                Exported {lastExport.filename}
              </span>
            </div>
            <p className="text-xs text-text-muted mt-1">
              Saved to Downloads • {lastExport.timestamp.toLocaleTimeString()}
            </p>
          </div>
        )}

        <div className="text-sm text-text-muted">
          <strong>Tip:</strong> Save your exports to cloud storage (Dropbox, iCloud, Google Drive) for automatic backup.
        </div>
      </div>
    </Modal>
  );
};