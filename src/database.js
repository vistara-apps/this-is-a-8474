import Dexie from 'dexie';

export class TaskDatabase extends Dexie {
  constructor() {
    super('QuickListDB');
    
    this.version(1).stores({
      tasks: '++id, title, completed, createdAt, completedAt, tags, subtasks, dueDate, templateId'
    });
  }
}

export const db = new TaskDatabase();

// Initialize app settings in localStorage
export const getSettings = () => {
  const defaultSettings = {
    powerFeaturesEnabled: false,
    theme: 'auto',
    lastExportDate: null
  };
  
  const stored = localStorage.getItem('quicklist-settings');
  return stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings;
};

export const saveSettings = (settings) => {
  localStorage.setItem('quicklist-settings', JSON.stringify(settings));
};

// Task operations
export const addTask = async (taskData) => {
  const task = {
    id: crypto.randomUUID(),
    title: taskData.title,
    completed: false,
    createdAt: new Date().toISOString(),
    completedAt: null,
    tags: taskData.tags || [],
    subtasks: taskData.subtasks || [],
    dueDate: taskData.dueDate || null,
    templateId: taskData.templateId || null
  };
  
  await db.tasks.add(task);
  return task;
};

export const updateTask = async (id, updates) => {
  return await db.tasks.update(id, updates);
};

export const deleteTask = async (id) => {
  return await db.tasks.delete(id);
};

export const getAllTasks = async () => {
  return await db.tasks.orderBy('createdAt').reverse().toArray();
};

export const toggleTaskComplete = async (id, completed) => {
  const updates = {
    completed,
    completedAt: completed ? new Date().toISOString() : null
  };
  return await updateTask(id, updates);
};