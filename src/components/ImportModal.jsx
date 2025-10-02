import React, { useState, useRef } from 'react';
import { Modal } from './Modal';
import { importFromFile } from '../utils/exportUtils';
import { addTask, getAllTasks } from '../database';
import { Upload, Check, FileText } from 'lucide-react';

export const ImportModal = ({ isOpen, onClose, onTasksImported }) => {
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef();

  const handleFileSelect = async (file) => {
    if (!file) return;

    setImporting(true);
    setImportResult(null);

    try {
      const importedTasks = await importFromFile(file);
      const existingTasks = await getAllTasks();
      const existingIds = new Set(existingTasks.map(t => t.id));
      
      let addedCount = 0;
      let skippedCount = 0;
      
      for (const taskData of importedTasks) {
        if (!existingIds.has(taskData.id)) {
          await addTask({
            title: taskData.title,
            completed: taskData.completed || false,
            tags: taskData.tags || [],
            subtasks: taskData.subtasks || [],
            dueDate: taskData.dueDate || null,
            templateId: taskData.templateId || null
          });
          addedCount++;
        } else {
          skippedCount++;
        }
      }
      
      setImportResult({ 
        success: true, 
        added: addedCount, 
        skipped: skippedCount,
        total: importedTasks.length 
      });
      onTasksImported();
    } catch (error) {
      setImportResult({ success: false, error: error.message });
    } finally {
      setImporting(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && (file.type === 'application/json' || file.name.endsWith('.json'))) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Import Tasks">
      <div className="space-y-4">
        <p className="text-text-muted">
          Import tasks from a previously exported QuickList JSON file.
        </p>

        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragOver ? 'border-primary bg-primary/5' : 'border-border'
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <FileText size={48} className="mx-auto text-text-muted mb-4" />
          <p className="text-text mb-2">Drag and drop your JSON file here</p>
          <p className="text-sm text-text-muted mb-4">or</p>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={importing}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-opacity-90 disabled:opacity-50"
          >
            {importing ? 'Importing...' : 'Choose File'}
          </button>
        </div>

        {importResult && (
          <div className={`p-4 rounded-lg border ${
            importResult.success 
              ? 'bg-success/10 border-success/20' 
              : 'bg-danger/10 border-danger/20'
          }`}>
            <div className="flex items-start gap-2">
              {importResult.success ? (
                <Check size={20} className="text-success mt-0.5" />
              ) : (
                <Upload size={20} className="text-danger mt-0.5" />
              )}
              <div className="flex-1">
                {importResult.success ? (
                  <div>
                    <p className="font-medium text-success">Import Successful!</p>
                    <p className="text-sm text-text-muted mt-1">
                      Added {importResult.added} new tasks
                      {importResult.skipped > 0 && ` • Skipped ${importResult.skipped} duplicates`}
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="font-medium text-danger">Import Failed</p>
                    <p className="text-sm text-text-muted mt-1">{importResult.error}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="text-sm text-text-muted bg-gray-50 p-3 rounded-lg">
          <strong>Supported formats:</strong> QuickList JSON exports (.json files)
          <br />
          <strong>Note:</strong> Duplicate tasks (same ID) will be skipped automatically.
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={(e) => handleFileSelect(e.target.files[0])}
          className="hidden"
        />
      </div>
    </Modal>
  );
};