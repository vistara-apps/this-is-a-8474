import React from 'react';
import { Modal } from './Modal';
import { TASK_TEMPLATES } from '../templates';
import { addTask } from '../database';

export const TemplateModal = ({ isOpen, onClose, onTasksAdded }) => {
  const handleUseTemplate = async (template) => {
    try {
      for (const taskData of template.tasks) {
        await addTask({
          ...taskData,
          templateId: template.id
        });
      }
      onTasksAdded();
      onClose();
    } catch (error) {
      console.error('Failed to add template tasks:', error);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Choose Template" size="large">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {TASK_TEMPLATES.map(template => (
          <div
            key={template.id}
            onClick={() => handleUseTemplate(template)}
            className="p-4 border border-border rounded-lg cursor-pointer hover:border-primary hover:shadow-card transition-all duration-200"
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl">{template.icon}</span>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-text mb-1">{template.name}</h3>
                <p className="text-sm text-text-muted mb-2">{template.description}</p>
                <p className="text-xs text-accent">{template.tasks.length} tasks</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
};