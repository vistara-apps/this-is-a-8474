import React, { useState, useRef } from 'react';
import QRCode from 'qrcode.react';
import { Modal } from './Modal';
import { generateQRData, parseQRData } from '../utils/exportUtils';
import { addTask, getAllTasks } from '../database';
import { QrCode, Camera, Upload, Check } from 'lucide-react';

export const QRModal = ({ isOpen, onClose, tasks, onTasksImported }) => {
  const [mode, setMode] = useState('export'); // 'export' or 'import'
  const [qrData, setQrData] = useState('');
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const fileInputRef = useRef();

  React.useEffect(() => {
    if (isOpen && mode === 'export') {
      const data = generateQRData(tasks);
      setQrData(data);
    }
  }, [isOpen, mode, tasks]);

  const handleFileImport = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setImporting(true);
    try {
      // For demo purposes, we'll assume the file contains QR data
      // In a real app, you'd use a QR code scanner library
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const content = e.target.result;
          const importedTasks = parseQRData(content);
          
          // Add imported tasks
          let addedCount = 0;
          const existingTasks = await getAllTasks();
          const existingIds = new Set(existingTasks.map(t => t.id));
          
          for (const taskData of importedTasks) {
            if (!existingIds.has(taskData.id)) {
              await addTask(taskData);
              addedCount++;
            }
          }
          
          setImportResult({ success: true, count: addedCount });
          onTasksImported();
        } catch (error) {
          setImportResult({ success: false, error: error.message });
        } finally {
          setImporting(false);
        }
      };
      reader.readAsText(file);
    } catch (error) {
      setImportResult({ success: false, error: error.message });
      setImporting(false);
    }
  };

  const handleScanQR = () => {
    // In a real implementation, you'd use getUserMedia and a QR scanner library
    // For now, we'll show a file picker as a fallback
    fileInputRef.current?.click();
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={mode === 'export' ? 'Share via QR Code' : 'Import via QR Code'}
      size="large"
    >
      <div className="space-y-4">
        <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
          <button
            onClick={() => setMode('export')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              mode === 'export' 
                ? 'bg-surface text-text shadow-sm' 
                : 'text-text-muted hover:text-text'
            }`}
          >
            Export Tasks
          </button>
          <button
            onClick={() => setMode('import')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              mode === 'import' 
                ? 'bg-surface text-text shadow-sm' 
                : 'text-text-muted hover:text-text'
            }`}
          >
            Import Tasks
          </button>
        </div>

        {mode === 'export' ? (
          <div className="text-center space-y-4">
            <div className="inline-block p-4 bg-surface border border-border rounded-lg">
              {qrData && (
                <QRCode 
                  value={qrData} 
                  size={200}
                  level="M"
                  includeMargin={true}
                />
              )}
            </div>
            <div className="space-y-2">
              <p className="text-text-muted">
                Scan this QR code with QuickList on another device to import {tasks.length} tasks.
              </p>
              <p className="text-sm text-text-muted">
                ⚠️ QR codes work best for up to 50 tasks. For larger lists, use file export.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={handleScanQR}
                disabled={importing}
                className="flex items-center gap-3 p-4 border border-border rounded-lg hover:border-primary hover:shadow-card transition-all duration-200 disabled:opacity-50"
              >
                <Camera size={24} className="text-primary" />
                <div className="text-left">
                  <h3 className="font-medium text-text">Scan QR Code</h3>
                  <p className="text-sm text-text-muted">Use device camera</p>
                </div>
              </button>
              
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={importing}
                className="flex items-center gap-3 p-4 border border-border rounded-lg hover:border-primary hover:shadow-card transition-all duration-200 disabled:opacity-50"
              >
                <Upload size={24} className="text-primary" />
                <div className="text-left">
                  <h3 className="font-medium text-text">Upload File</h3>
                  <p className="text-sm text-text-muted">Select QR data file</p>
                </div>
              </button>
            </div>

            {importResult && (
              <div className={`p-3 rounded-lg border ${
                importResult.success 
                  ? 'bg-success/10 border-success/20 text-success' 
                  : 'bg-danger/10 border-danger/20 text-danger'
              }`}>
                <div className="flex items-center gap-2">
                  {importResult.success ? <Check size={16} /> : <Upload size={16} />}
                  <span className="text-sm font-medium">
                    {importResult.success 
                      ? `Imported ${importResult.count} tasks successfully!`
                      : `Import failed: ${importResult.error}`
                    }
                  </span>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.txt"
              onChange={handleFileImport}
              className="hidden"
            />
          </div>
        )}
      </div>
    </Modal>
  );
};