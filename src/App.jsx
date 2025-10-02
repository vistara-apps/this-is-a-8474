import React, { useState, useEffect } from 'react';
import { Plus, Menu, Settings, Download, QrCode, Upload, Zap } from 'lucide-react';
import { TaskItem } from './components/TaskItem';
import { Modal } from './components/Modal';
import { TemplateModal } from './components/TemplateModal';
import { ExportModal } from './components/ExportModal';
import { QRModal } from './components/QRModal';
import { ImportModal } from './components/ImportModal';
import { getAllTasks, addTask, getSettings, saveSettings } from './database';

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState(getSettings());
  
  // Modal states
  const [showMenu, setShowMenu] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [showPowerFeaturePrompt, setShowPowerFeaturePrompt] = useState(false);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const allTasks = await getAllTasks();
      setTasks(allTasks);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    // Check for tags in the title
    const tagMatches = newTaskTitle.match(/#\w+/g);
    if (tagMatches && !settings.powerFeaturesEnabled) {
      setShowPowerFeaturePrompt(true);
      return;
    }

    try {
      const tags = tagMatches ? tagMatches.map(tag => tag.slice(1)) : [];
      const cleanTitle = newTaskTitle.replace(/#\w+/g, '').trim();
      
      await addTask({
        title: cleanTitle,
        tags: settings.powerFeaturesEnabled ? tags : []
      });
      
      setNewTaskTitle('');
      loadTasks();
    } catch (error) {
      console.error('Failed to add task:', error);
    }
  };

  const handleEnablePowerFeatures = () => {
    const newSettings = { ...settings, powerFeaturesEnabled: true };
    setSettings(newSettings);
    saveSettings(newSettings);
    setShowPowerFeaturePrompt(false);
    
    // Now add the task with tags
    handleAddTask({ preventDefault: () => {} });
  };

  const completedCount = tasks.filter(task => task.completed).length;
  const pendingCount = tasks.length - completedCount;

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-muted">Loading your tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="bg-surface border-b border-border">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-text">QuickList</h1>
              <p className="text-sm text-text-muted">
                {pendingCount} pending • {completedCount} completed
              </p>
            </div>
            <button
              onClick={() => setShowMenu(true)}
              className="p-2 rounded-lg hover:bg-gray-100 text-text-muted hover:text-text"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-6">
        {/* Add Task Form */}
        <form onSubmit={handleAddTask} className="mb-6">
          <div className="flex gap-3">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder={tasks.length === 0 ? "Add your first task..." : "Add a new task..."}
              className="flex-1 px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-surface"
            />
            <button
              type="submit"
              disabled={!newTaskTitle.trim()}
              className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add
            </button>
          </div>
          {settings.powerFeaturesEnabled && (
            <p className="text-xs text-text-muted mt-2">
              Tip: Use #tags to organize your tasks
            </p>
          )}
        </form>

        {/* Task List */}
        <div className="space-y-3">
          {tasks.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📝</div>
              <h3 className="text-lg font-medium text-text mb-2">No tasks yet</h3>
              <p className="text-text-muted mb-4">Add your first task to get started!</p>
              <button
                onClick={() => setShowTemplates(true)}
                className="px-4 py-2 bg-accent text-white rounded-lg hover:bg-opacity-90"
              >
                Try a Template
              </button>
            </div>
          ) : (
            tasks.map(task => (
              <TaskItem
                key={task.id}
                task={task}
                onUpdate={loadTasks}
                powerFeaturesEnabled={settings.powerFeaturesEnabled}
              />
            ))
          )}
        </div>

        {/* Floating Add Button */}
        {tasks.length > 0 && (
          <button
            onClick={() => setShowTemplates(true)}
            className="fixed bottom-6 right-6 w-14 h-14 bg-accent text-white rounded-full shadow-lg hover:shadow-xl hover:bg-opacity-90 flex items-center justify-center"
          >
            <Plus size={24} />
          </button>
        )}
      </main>

      {/* Menu Modal */}
      <Modal isOpen={showMenu} onClose={() => setShowMenu(false)} title="Menu">
        <div className="space-y-3">
          <button
            onClick={() => {
              setShowMenu(false);
              setShowTemplates(true);
            }}
            className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-left"
          >
            <Plus size={20} className="text-accent" />
            <div>
              <p className="font-medium text-text">Use Template</p>
              <p className="text-sm text-text-muted">Quick-add common tasks</p>
            </div>
          </button>
          
          <button
            onClick={() => {
              setShowMenu(false);
              setShowExport(true);
            }}
            className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-left"
          >
            <Download size={20} className="text-primary" />
            <div>
              <p className="font-medium text-text">Export Tasks</p>
              <p className="text-sm text-text-muted">Save backup to file</p>
            </div>
          </button>
          
          <button
            onClick={() => {
              setShowMenu(false);
              setShowImport(true);
            }}
            className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-left"
          >
            <Upload size={20} className="text-success" />
            <div>
              <p className="font-medium text-text">Import Tasks</p>
              <p className="text-sm text-text-muted">Restore from backup</p>
            </div>
          </button>
          
          <button
            onClick={() => {
              setShowMenu(false);
              setShowQR(true);
            }}
            className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-left"
          >
            <QrCode size={20} className="text-accent" />
            <div>
              <p className="font-medium text-text">QR Sync</p>
              <p className="text-sm text-text-muted">Share between devices</p>
            </div>
          </button>

          <hr className="border-border" />
          
          <button
            onClick={() => {
              const newSettings = { ...settings, powerFeaturesEnabled: !settings.powerFeaturesEnabled };
              setSettings(newSettings);
              saveSettings(newSettings);
            }}
            className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-left"
          >
            <Zap size={20} className={settings.powerFeaturesEnabled ? "text-accent" : "text-text-muted"} />
            <div>
              <p className="font-medium text-text">Power Features</p>
              <p className="text-sm text-text-muted">
                {settings.powerFeaturesEnabled ? 'Enabled' : 'Disabled'} • Tags, subtasks, due dates
              </p>
            </div>
          </button>
        </div>
      </Modal>

      {/* Template Modal */}
      <TemplateModal
        isOpen={showTemplates}
        onClose={() => setShowTemplates(false)}
        onTasksAdded={loadTasks}
      />

      {/* Export Modal */}
      <ExportModal
        isOpen={showExport}
        onClose={() => setShowExport(false)}
        tasks={tasks}
      />

      {/* QR Modal */}
      <QRModal
        isOpen={showQR}
        onClose={() => setShowQR(false)}
        tasks={tasks}
        onTasksImported={loadTasks}
      />

      {/* Import Modal */}
      <ImportModal
        isOpen={showImport}
        onClose={() => setShowImport(false)}
        onTasksImported={loadTasks}
      />

      {/* Power Features Prompt */}
      <Modal
        isOpen={showPowerFeaturePrompt}
        onClose={() => setShowPowerFeaturePrompt(false)}
        title="Enable Power Features?"
      >
        <div className="space-y-4">
          <p className="text-text">
            You're using tags! Would you like to enable power features like tags, subtasks, and due dates?
          </p>
          <div className="flex gap-3">
            <button
              onClick={handleEnablePowerFeatures}
              className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-opacity-90"
            >
              Yes, Enable
            </button>
            <button
              onClick={() => setShowPowerFeaturePrompt(false)}
              className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-gray-50"
            >
              Not Now
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default App;