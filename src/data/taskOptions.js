// Shared options keep the form and the task cards in sync.
export const CATEGORIES = ['Personal', 'Work', 'Design', 'Errand'];

export const PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export const PRIORITY_LABELS = Object.fromEntries(
  PRIORITIES.map((priority) => [priority.value, priority.label]),
);
