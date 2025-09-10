import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Sparkles, Calendar as CalendarIcon, Flag } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface TodoInputProps {
  onAdd: (text: string, priority: 'low' | 'medium' | 'high', dueDate?: Date) => void;
}

export const TodoInput: React.FC<TodoInputProps> = ({ onAdd }) => {
  const [text, setText] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [dueDate, setDueDate] = useState<Date>();
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onAdd(text, priority, dueDate);
      setText('');
      setPriority('medium');
      setDueDate(undefined);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      handleSubmit(e);
    }
  };

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'high':
        return 'text-priority-high border-priority-high/20 bg-priority-high/5';
      case 'medium':
        return 'text-priority-medium border-priority-medium/20 bg-priority-medium/5';
      case 'low':
        return 'text-priority-low border-priority-low/20 bg-priority-low/5';
      default:
        return 'text-muted-foreground border-border/50 bg-background/50';
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="relative flex-1">
        <Input
          type="text"
          placeholder="Add a new task..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyPress={handleKeyPress}
          className="pr-10 bg-background/50 border-border/50 focus:border-primary focus:ring-primary/20 transition-smooth text-base h-12"
        />
        <Sparkles className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
      </div>

      <div className="flex gap-3 flex-wrap">
        {/* Priority Selector */}
        <Select value={priority} onValueChange={(value: 'low' | 'medium' | 'high') => setPriority(value)}>
          <SelectTrigger className={cn("w-[140px] h-10", getPriorityColor(priority))}>
            <Flag className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="low" className="text-priority-low">
              <div className="flex items-center">
                <Flag className="w-4 h-4 mr-2 text-priority-low" />
                Low Priority
              </div>
            </SelectItem>
            <SelectItem value="medium" className="text-priority-medium">
              <div className="flex items-center">
                <Flag className="w-4 h-4 mr-2 text-priority-medium" />
                Medium Priority
              </div>
            </SelectItem>
            <SelectItem value="high" className="text-priority-high">
              <div className="flex items-center">
                <Flag className="w-4 h-4 mr-2 text-priority-high" />
                High Priority
              </div>
            </SelectItem>
          </SelectContent>
        </Select>

        {/* Due Date Picker */}
        <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-[180px] h-10 justify-start text-left font-normal",
                !dueDate && "text-muted-foreground",
                dueDate && "border-primary/30 bg-primary/5"
              )}
            >
              <CalendarIcon className="w-4 h-4 mr-2" />
              {dueDate ? format(dueDate, "MMM dd, yyyy") : "Set due date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={dueDate}
              onSelect={(date) => {
                setDueDate(date);
                setIsCalendarOpen(false);
              }}
              disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
              initialFocus
              className="p-3 pointer-events-auto"
            />
            {dueDate && (
              <div className="p-3 border-t">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setDueDate(undefined);
                    setIsCalendarOpen(false);
                  }}
                  className="w-full text-muted-foreground hover:text-foreground"
                >
                  Clear due date
                </Button>
              </div>
            )}
          </PopoverContent>
        </Popover>

        {/* Add Task Button */}
        <Button 
          type="submit" 
          disabled={!text.trim()}
          className="bg-gradient-primary hover:shadow-todo-glow transition-smooth h-10 px-6 ml-auto"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Task
        </Button>
      </div>
    </form>
  );
};