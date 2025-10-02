export const TASK_TEMPLATES = [
  {
    id: 'morning-routine',
    name: 'Morning Routine',
    description: 'Start your day right',
    icon: '☀️',
    tasks: [
      { title: 'Make bed', tags: ['routine'] },
      { title: 'Drink water (16oz)', tags: ['health'] },
      { title: 'Meditate 5 minutes', tags: ['mindfulness'] },
      { title: 'Review daily priorities', tags: ['planning'] },
      { title: 'Light stretching', tags: ['health'] },
      { title: 'Healthy breakfast', tags: ['nutrition'] },
      { title: 'Check calendar', tags: ['planning'] }
    ]
  },
  {
    id: 'grocery-list',
    name: 'Grocery List',
    description: 'Weekly shopping essentials',
    icon: '🛒',
    tasks: [
      { title: 'Fruits & vegetables', tags: ['produce'] },
      { title: 'Protein (chicken, fish, tofu)', tags: ['protein'] },
      { title: 'Grains & bread', tags: ['carbs'] },
      { title: 'Dairy & eggs', tags: ['dairy'] },
      { title: 'Pantry staples', tags: ['pantry'] },
      { title: 'Snacks', tags: ['snacks'] },
      { title: 'Cleaning supplies', tags: ['household'] }
    ]
  },
  {
    id: 'workout',
    name: 'Workout',
    description: 'Full body fitness routine',
    icon: '💪',
    tasks: [
      { title: 'Warm-up (5 min)', tags: ['fitness'] },
      { title: 'Push-ups x20', tags: ['strength'] },
      { title: 'Squats x25', tags: ['strength'] },
      { title: 'Plank 60 seconds', tags: ['core'] },
      { title: 'Burpees x10', tags: ['cardio'] },
      { title: 'Cool down stretch', tags: ['recovery'] }
    ]
  },
  {
    id: 'weekly-review',
    name: 'Weekly Review',
    description: 'Reflect and plan ahead',
    icon: '📝',
    tasks: [
      { title: 'Review completed goals', tags: ['reflection'] },
      { title: 'Identify wins and challenges', tags: ['reflection'] },
      { title: 'Plan next week priorities', tags: ['planning'] },
      { title: 'Schedule important tasks', tags: ['planning'] },
      { title: 'Clean workspace', tags: ['organization'] },
      { title: 'Review financial goals', tags: ['finance'] }
    ]
  },
  {
    id: 'deep-work',
    name: 'Deep Work Session',
    description: 'Focused productivity block',
    icon: '🎯',
    tasks: [
      { title: 'Clear desk and distractions', tags: ['setup'] },
      { title: 'Set phone to Do Not Disturb', tags: ['focus'] },
      { title: 'Define session objective', tags: ['planning'] },
      { title: 'Work block 1 (25 min)', tags: ['work'] },
      { title: 'Short break (5 min)', tags: ['break'] },
      { title: 'Work block 2 (25 min)', tags: ['work'] },
      { title: 'Review and document progress', tags: ['reflection'] }
    ]
  }
];

export const getTemplateById = (id) => {
  return TASK_TEMPLATES.find(template => template.id === id);
};