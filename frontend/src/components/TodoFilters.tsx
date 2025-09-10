
import React from 'react';
import { Button } from '@/components/ui/button';
import { List, Clock, CheckCircle, Flag, Calendar, AlertCircle } from 'lucide-react';
import { FilterType } from './TodoApp';
import { cn } from '@/lib/utils';

interface TodoFiltersProps {
  currentFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}

export const TodoFilters: React.FC<TodoFiltersProps> = ({
  currentFilter,
  onFilterChange,
}) => {
  const filters = [
    { key: 'all' as FilterType, label: 'All Tasks', icon: List },
    { key: 'active' as FilterType, label: 'Active', icon: Clock },
    { key: 'completed' as FilterType, label: 'Completed', icon: CheckCircle },
    { key: 'high' as FilterType, label: 'High Priority', icon: Flag, color: 'text-priority-high' },
    { key: 'medium' as FilterType, label: 'Medium Priority', icon: Flag, color: 'text-priority-medium' },
    { key: 'low' as FilterType, label: 'Low Priority', icon: Flag, color: 'text-priority-low' },
    { key: 'overdue' as FilterType, label: 'Overdue', icon: AlertCircle, color: 'text-danger' },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {filters.map(({ key, label, icon: Icon, color }) => (
        <Button
          key={key}
          variant={currentFilter === key ? "default" : "outline"}
          size="sm"
          onClick={() => onFilterChange(key)}
          className={cn(
            "transition-smooth",
            currentFilter === key
              ? "bg-gradient-primary shadow-todo-glow"
              : "bg-background/50 hover:bg-background border-border/50 hover:border-primary/30"
          )}
        >
          <Icon className={cn("w-4 h-4 mr-2", color)} />
          {label}
        </Button>
      ))}
    </div>
  );
};