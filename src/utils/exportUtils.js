import LZString from 'lz-string';

export const exportToJSON = (tasks) => {
  const exportData = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    tasks: tasks
  };
  
  const jsonString = JSON.stringify(exportData, null, 2);
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `quicklist-export-${timestamp}.json`;
  
  downloadFile(jsonString, filename, 'application/json');
  return filename;
};

export const exportToTXT = (tasks) => {
  const completedTasks = tasks.filter(t => t.completed);
  const pendingTasks = tasks.filter(t => !t.completed);
  
  let content = `QuickList Export - ${new Date().toLocaleDateString()}\n\n`;
  
  if (pendingTasks.length > 0) {
    content += `PENDING TASKS (${pendingTasks.length}):\n`;
    content += pendingTasks.map(t => `[ ] ${t.title}`).join('\n');
    content += '\n\n';
  }
  
  if (completedTasks.length > 0) {
    content += `COMPLETED TASKS (${completedTasks.length}):\n`;
    content += completedTasks.map(t => `[x] ${t.title}`).join('\n');
  }
  
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `quicklist-export-${timestamp}.txt`;
  
  downloadFile(content, filename, 'text/plain');
  return filename;
};

const downloadFile = (content, filename, mimeType) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const generateQRData = (tasks) => {
  const qrData = {
    version: '1.0',
    timestamp: Date.now(),
    tasks: tasks.map(task => ({
      id: task.id,
      title: task.title,
      completed: task.completed,
      createdAt: task.createdAt,
      tags: task.tags || [],
      subtasks: task.subtasks || [],
      dueDate: task.dueDate
    }))
  };
  
  // Compress the data to fit in QR code
  const jsonString = JSON.stringify(qrData);
  const compressed = LZString.compressToBase64(jsonString);
  
  return compressed;
};

export const parseQRData = (compressedData) => {
  try {
    const decompressed = LZString.decompressFromBase64(compressedData);
    if (!decompressed) throw new Error('Failed to decompress data');
    
    const data = JSON.parse(decompressed);
    if (!data.version || !data.tasks) throw new Error('Invalid data format');
    
    return data.tasks;
  } catch (error) {
    throw new Error('Invalid QR code data');
  }
};

export const importFromFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const content = e.target.result;
        const data = JSON.parse(content);
        
        if (!data.tasks || !Array.isArray(data.tasks)) {
          throw new Error('Invalid file format');
        }
        
        resolve(data.tasks);
      } catch (error) {
        reject(new Error('Failed to parse file'));
      }
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};