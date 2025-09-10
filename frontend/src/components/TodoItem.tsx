import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Check, X, Edit3, Trash2, Calendar, Flag, GripVertical, Clock } from 'lucide-react';
import { Todo } from './TodoApp';
import { cn } from '@/lib/utils';
import { format, isToday, isPast } from 'date-fns';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, newText: string) => void;
}

export const TodoItem: React.FC<TodoItemProps> = ({
  todo,
  onToggle,
  onDelete,
  onEdit,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: todo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleEdit = () => {
    if (editText.trim() && editText !== todo.text) {
      onEdit(todo.id, editText);
    }
    setIsEditing(false);
    setEditText(todo.text);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditText(todo.text);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleEdit();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const formatDueDate = (date: Date) => {
    if (isToday(date)) {
      return 'Today';
    }
    return format(date, 'MMM dd, yyyy');
  };

  const getPriorityConfig = (priority: string) => {
    switch (priority) {
      case 'high':
        return { 
          color: 'bg-priority-high text-priority-high-foreground', 
          icon: Flag,
          label: 'High'
        };
      case 'medium':
        return { 
          color: 'bg-priority-medium text-priority-medium-foreground', 
          icon: Flag,
          label: 'Medium'
        };
      case 'low':
        return { 
          color: 'bg-priority-low text-priority-low-foreground', 
          icon: Flag,
          label: 'Low'
        };
      default:
        return { 
          color: 'bg-muted text-muted-foreground', 
          icon: Flag,
          label: 'Medium'
        };
    }
  };

  const isOverdue = todo.dueDate && isPast(todo.dueDate) && !todo.completed;
  const priorityConfig = getPriorityConfig(todo.priority);
  const PriorityIcon = priorityConfig.icon;

  return (
    <Card 
      ref={setNodeRef}
      style={style}
      className={cn(
        "bg-gradient-card border-0 shadow-todo-md transition-smooth hover:shadow-todo-lg todo-item-enter",
        todo.completed && "opacity-75",
        isDragging && "opacity-50 rotate-3 scale-105 shadow-todo-glow z-50",
        isOverdue && "ring-2 ring-danger/20 bg-gradient-to-r from-danger/5 to-transparent"
      )}
    >
      <div className="p-4 flex items-start gap-3">
        {/* Drag Handle */}
        <div 
          {...attributes}
          {...listeners}
          className="flex-shrink-0 mt-1 cursor-grab active:cursor-grabbing opacity-40 hover:opacity-70 transition-opacity"
        >
          <GripVertical className="w-4 h-4 text-muted-foreground" />
        </div>

        {/* Checkbox */}
        <div className="flex-shrink-0 mt-1">
          <Checkbox
            id={todo.id}
            checked={todo.completed}
            onCheckedChange={() => onToggle(todo.id)}
            className={cn(
              "w-5 h-5 transition-smooth",
              todo.completed && "data-[state=checked]:bg-success data-[state=checked]:border-success"
            )}
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <Input
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onKeyDown={handleKeyPress}
              onBlur={handleEdit}
              className="bg-background/50 border-border/50 focus:border-primary focus:ring-primary/20 transition-smooth"
              autoFocus
            />
          ) : (
            <div>
              <div className="flex items-start gap-2 mb-2">
                <p
                  className={cn(
                    "text-base transition-smooth cursor-pointer hover:text-primary/80 flex-1",
                    todo.completed && "line-through text-muted-foreground"
                  )}
                  onClick={() => !todo.completed && setIsEditing(true)}
                >
                  {todo.text}
                </p>
                
                {/* Priority Badge */}
                <Badge variant="secondary" className={cn("text-xs px-2 py-1", priorityConfig.color)}>
                  <PriorityIcon className="w-3 h-3 mr-1" />
                  {priorityConfig.label}
                </Badge>
              </div>

              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                {/* Created Date */}
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>Created {formatDate(todo.createdAt)}</span>
                </div>

                {/* Due Date */}
                {todo.dueDate && (
                  <div className={cn(
                    "flex items-center gap-1",
                    isOverdue && "text-danger font-medium"
                  )}>
                    <Clock className="w-3 h-3" />
                    <span>
                      Due {formatDueDate(todo.dueDate)}
                      {isOverdue && " (Overdue)"}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {isEditing ? (
            <>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleEdit}
                className="h-8 w-8 p-0 text-success hover:text-success hover:bg-success/10 transition-smooth"
              >
                <Check className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleCancel}
                className="h-8 w-8 p-0 text-danger hover:text-danger hover:bg-danger/10 transition-smooth"
              >
                <X className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsEditing(true)}
                disabled={todo.completed}
                className="h-8 w-8 p-0 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-smooth"
              >
                <Edit3 className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onDelete(todo.id)}
                className="h-8 w-8 p-0 text-muted-foreground hover:text-danger hover:bg-danger/10 transition-smooth"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </>
          )}
        </div>
      </div>
    </Card>
  );
};