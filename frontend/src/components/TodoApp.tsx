
import React, { useState, useEffect } from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { TodoInput } from './TodoInput';
import { TodoItem } from './TodoItem';
import { TodoFilters } from './TodoFilters';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CheckCircle, ListTodo, Trash2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: Date;
  dueDate?: Date;
  priority: 'low' | 'medium' | 'high';
}

export type FilterType = 'all' | 'active' | 'completed' | 'high' | 'medium' | 'low' | 'overdue';

export const TodoApp: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Load todos from localStorage on mount
  useEffect(() => {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
      try {
        const parsedTodos = JSON.parse(savedTodos).map((todo: Todo) => ({
          ...todo,
          createdAt: new Date(todo.createdAt),
          dueDate: todo.dueDate ? new Date(todo.dueDate) : undefined,
          priority: todo.priority || 'medium',
        }));
        setTodos(parsedTodos);
      } catch (error) {
        console.error('Failed to load todos from localStorage:', error);
      }
    }
  }, []);

  // Save todos to localStorage whenever todos change
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  const addTodo = (text: string, priority: 'low' | 'medium' | 'high' = 'medium', dueDate?: Date) => {
    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text: text.trim(),
      completed: false,
      createdAt: new Date(),
      priority,
      dueDate,
    };
    setTodos(prev => [newTodo, ...prev]);
    toast({
      title: "Task added!",
      description: "Your new task has been added successfully.",
    });
  };

  const toggleTodo = (id: string) => {
    setTodos(prev => 
      prev.map(todo => 
        todo.id === id 
          ? { ...todo, completed: !todo.completed }
          : todo
      )
    );
  };

  // delete todo
  const deleteTodo = (id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
    toast({
      title: "Task deleted",
      description: "Your task has been removed.",
    //   variant: "destructive",
    });
  };

  //edit todo 
  const editTodo = (id: string, newText: string) => {
    setTodos(prev =>
      prev.map(todo =>
        todo.id === id
          ? { ...todo, text: newText.trim() }
          : todo
      )
    );
    toast({
      title: "Task updated",
      description: "Your task has been updated successfully.",
    });
  };

  const clearCompleted = () => {
    const completedCount = todos.filter(todo => todo.completed).length;
    setTodos(prev => prev.filter(todo => !todo.completed));
    if (completedCount > 0) {
      toast({
        title: "Completed tasks cleared",
        description: `${completedCount} completed task${completedCount > 1 ? 's' : ''} removed.`,
      });
    }
  };
 
  //drag and drop
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      setTodos((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);

        return arrayMove(items, oldIndex, newIndex);
      });
      
      toast({
        title: "Task reordered",
        description: "Your task has been moved to a new position.",
      });
    }
  };

   //filter todo
   
  const getFilteredTodos = () => {
    const now = new Date();
    switch (filter) {
      case 'active':
        return todos.filter(todo => !todo.completed);
      case 'completed':
        return todos.filter(todo => todo.completed);
      case 'high':
        return todos.filter(todo => todo.priority === 'high' && !todo.completed);
      case 'medium':
        return todos.filter(todo => todo.priority === 'medium' && !todo.completed);
      case 'low':
        return todos.filter(todo => todo.priority === 'low' && !todo.completed);
      case 'overdue':
        return todos.filter(todo => 
          !todo.completed && 
          todo.dueDate && 
          todo.dueDate < now
        );
      default:
        return todos;
    }
  };

  const activeTodosCount = todos.filter(todo => !todo.completed).length;
  const completedTodosCount = todos.filter(todo => todo.completed).length;
  const highPriorityCount = todos.filter(todo => todo.priority === 'high' && !todo.completed).length;
  const overdueTodosCount = todos.filter(todo => {
    const now = new Date();
    return !todo.completed && todo.dueDate && todo.dueDate < now;
  }).length;
  const filteredTodos = getFilteredTodos();

  return (
    <div className="min-h-screen bg-gradient-background p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-primary rounded-2xl shadow-todo-glow mb-4">
            <ListTodo className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
            Todo App
          </h1>
          <p className="text-muted-foreground text-lg">
            Stay organized and productive with your daily tasks
          </p>
        </div>

        {/* Add Todo */}
        <Card className="bg-gradient-card border-0 shadow-todo-lg mb-6">
          <div className="p-6">
            <TodoInput onAdd={addTodo} />
          </div>
        </Card>

        {/* Stats */}
        {todos.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            <Card className="bg-gradient-card border-0 shadow-todo-md">
              <div className="p-4 text-center">
                <div className="text-2xl font-bold text-primary mb-1">{todos.length}</div>
                <div className="text-sm text-muted-foreground">Total</div>
              </div>
            </Card>
            <Card className="bg-gradient-card border-0 shadow-todo-md">
              <div className="p-4 text-center">
                <div className="text-2xl font-bold text-danger mb-1">{activeTodosCount}</div>
                <div className="text-sm text-muted-foreground">Active</div>
              </div>
            </Card>
            <Card className="bg-gradient-card border-0 shadow-todo-md">
              <div className="p-4 text-center">
                <div className="text-2xl font-bold text-priority-high mb-1">{highPriorityCount}</div>
                <div className="text-sm text-muted-foreground">High Priority</div>
              </div>
            </Card>
            <Card className="bg-gradient-card border-0 shadow-todo-md">
              <div className="p-4 text-center">
                <div className="text-2xl font-bold text-success mb-1">{completedTodosCount}</div>
                <div className="text-sm text-muted-foreground">Completed</div>
              </div>
            </Card>
            {overdueTodosCount > 0 && (
              <Card className="bg-gradient-card border-0 shadow-todo-md col-span-2 sm:col-span-4">
                <div className="p-4 text-center">
                  <div className="text-2xl font-bold text-danger mb-1">{overdueTodosCount}</div>
                  <div className="text-sm text-muted-foreground">Overdue Tasks</div>
                </div>
              </Card>
            )}
          </div>
        )}

        {/* Filters */}
        {todos.length > 0 && (
          <Card className="bg-gradient-card border-0 shadow-todo-md mb-6">
            <div className="p-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <TodoFilters currentFilter={filter} onFilterChange={setFilter} />
                {completedTodosCount > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearCompleted}
                    className="text-danger border-danger/20 hover:bg-danger hover:text-danger-foreground transition-smooth"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear Completed ({completedTodosCount})
                  </Button>
                )}
              </div>
            </div>
          </Card>
        )}

        {/* Todo List */}
        <DndContext 
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          modifiers={[restrictToVerticalAxis]}
        >
          <SortableContext items={filteredTodos.map(todo => todo.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {filteredTodos.length > 0 ? (
                filteredTodos.map((todo) => (
                  <TodoItem
                    key={todo.id}
                    todo={todo}
                    onToggle={toggleTodo}
                    onDelete={deleteTodo}
                    onEdit={editTodo}
                  />
                ))
              ) : (
                <Card className="bg-gradient-card border-0 shadow-todo-md">
                  <div className="p-12 text-center">
                    <CheckCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                    <h3 className="text-xl font-semibold text-muted-foreground mb-2">
                      {todos.length === 0 
                        ? "No tasks yet" 
                        : filter === 'active' 
                          ? "No active tasks" 
                          : filter === 'completed'
                            ? "No completed tasks"
                            : filter === 'overdue'
                              ? "No overdue tasks"
                              : `No ${filter} priority tasks`
                      }
                    </h3>
                    <p className="text-muted-foreground">
                      {todos.length === 0 
                        ? "Add your first task to get started!" 
                        : filter === 'active' 
                          ? "Great job! All tasks completed." 
                          : filter === 'completed'
                            ? "Complete some tasks to see them here."
                            : filter === 'overdue'
                              ? "No tasks are overdue."
                              : `No ${filter} priority tasks found.`
                      }
                    </p>
                  </div>
                </Card>
              )}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
};