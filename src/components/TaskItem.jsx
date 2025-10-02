import React, { useState } from 'react';
import { Check, Edit3, Trash2, Plus, ChevronDown, ChevronRight } from 'lucide-react';
import { toggleTaskComplete, updateTask, deleteTask } from '../database';

export const TaskItem = ({ task, onUpdate, powerFeaturesEnabled }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [showSubtasks, setShowSubtasks] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [newSubtask, setNewSubtask] = useState('');

  const handleToggleComplete = async () => {
    await toggleTaskComplete(task.id, !task.completed);
    onUpdate();
  };

  const handleSaveEdit = async () => {
    if (editTitle.trim()) {
      // Extract tags from title
      const tagMatches = editTitle.match(/#\w+/g) || [];
      const tags = tagMatches.map(tag => tag.slice(1));
      const cleanTitle = editTitle.replace(/#\w+/g, '').trim();
      
      await updateTask(task.id, { 
        title: cleanTitle,
        tags: powerFeaturesEnabled ? [...new Set([...task.tags, ...tags])] : task.tags
      });
      setIsEditing(false);
      onUpdate();
    }
  };

  const handleDelete = async () => {
    if (confirm('Delete this task?')) {
      await deleteTask(task.id);
      onUpdate();
    }
  };

  const handleAddTag = async () => {
    if (newTag.trim() && !task.tags.includes(newTag.trim())) {
      await updateTask(task.id, {
        tags: [...task.tags, newTag.trim()]
      });
      setNewTag('');
      onUpdate();
    }
  };

  const handleRemoveTag = async (tagToRemove) => {
    await updateTask(task.id, {
      tags: task.tags.filter(tag => tag !== tagToRemove)
    });
    onUpdate();
  };

  const handleAddSubtask = async () => {
    if (newSubtask.trim()) {
      const subtasks = [...(task.subtasks || []), {
        id: crypto.randomUUID(),
        title: newSubtask.trim(),
        completed: false
      }];
      await updateTask(task.id, { subtasks });
      setNewSubtask('');
      onUpdate();
    }
  };

  const handleToggleSubtask = async (subtaskId) => {
    const subtasks = task.subtasks.map(st => 
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    await updateTask(task.id, { subtasks });
    onUpdate();
  };

  const hasSubtasks = task.subtasks && task.subtasks.length > 0;
  const hasTags = task.tags && task.tags.length > 0;

  return (
    <div className="bg-surface rounded-lg border border-border shadow-card hover:shadow-card-hover transition-shadow duration-200">
      <div className="p-4">
        <div className="flex items-start gap-3">
          <button
            onClick={handleToggleComplete}
            className={`mt-1 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors duration-150 ${
              task.completed 
                ? 'bg-success border-success text-white' 
                : 'border-border hover:border-primary'
            }`}
          >
            {task.completed && <Check size={12} />}
          </button>

          <div className="flex-1 min-w-0">
            {isEditing ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveEdit();
                    if (e.key === 'Escape') setIsEditing(false);
                  }}
                  className="w-full px-3 py-2 border border-border rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleSaveEdit}
                    className="px-3 py-1 bg-primary text-white rounded text-sm hover:bg-opacity-90"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h3 className={`font-medium ${task.completed ? 'text-text-muted line-through' : 'text-text'}`}>
                  {task.title}
                </h3>
                
                {powerFeaturesEnabled && hasTags && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {task.tags.map(tag => (
                      <span
                        key={tag}
                        onClick={() => handleRemoveTag(tag)}
                        className="inline-flex items-center px-2 py-1 text-xs bg-accent/10 text-accent rounded-full cursor-pointer hover:bg-accent/20"
                      >
                        #{tag} ×
                      </span>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex items-center gap-1">
            {hasSubtasks && (
              <button
                onClick={() => setShowSubtasks(!showSubtasks)}
                className="p-1 text-text-muted hover:text-text"
              >
                {showSubtasks ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </button>
            )}
            <button
              onClick={() => setIsEditing(true)}
              className="p-1 text-text-muted hover:text-text"
            >
              <Edit3 size={16} />
            </button>
            <button
              onClick={handleDelete}
              className="p-1 text-text-muted hover:text-danger"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {powerFeaturesEnabled && !isEditing && (
          <div className="mt-3 space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                placeholder="Add tag..."
                className="flex-1 px-2 py-1 text-sm border border-border rounded focus:ring-1 focus:ring-primary focus:border-transparent"
              />
              <button
                onClick={handleAddTag}
                disabled={!newTag.trim()}
                className="px-2 py-1 text-sm bg-accent text-white rounded disabled:opacity-50 hover:bg-opacity-90"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>
        )}

        {showSubtasks && hasSubtasks && (
          <div className="mt-3 pl-6 space-y-2">
            {task.subtasks.map(subtask => (
              <div key={subtask.id} className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleSubtask(subtask.id)}
                  className={`w-4 h-4 rounded border flex items-center justify-center ${
                    subtask.completed 
                      ? 'bg-success border-success text-white' 
                      : 'border-border hover:border-primary'
                  }`}
                >
                  {subtask.completed && <Check size={10} />}
                </button>
                <span className={`text-sm ${subtask.completed ? 'text-text-muted line-through' : 'text-text'}`}>
                  {subtask.title}
                </span>
              </div>
            ))}
            
            {powerFeaturesEnabled && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSubtask}
                  onChange={(e) => setNewSubtask(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask()}
                  placeholder="Add subtask..."
                  className="flex-1 px-2 py-1 text-sm border border-border rounded focus:ring-1 focus:ring-primary focus:border-transparent"
                />
                <button
                  onClick={handleAddSubtask}
                  disabled={!newSubtask.trim()}
                  className="px-2 py-1 text-sm bg-primary text-white rounded disabled:opacity-50 hover:bg-opacity-90"
                >
                  <Plus size={14} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};