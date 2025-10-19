import React, { useState, useEffect, useCallback } from 'react';
import TodoItem from './TodoItem';
import TodoForm from './TodoForm';
import SearchBar from './SearchBar';

const API_URL = 'http://localhost:3001/todos';

const TodoList = () => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortAlphabetical, setSortAlphabetical] = useState(false);

  const fetchTodos = useCallback(async () => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error('Failed to fetch todos');
      }
      const data = await response.json();
      setTodos(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const addTodo = async (title) => {
    try {
      const newTodo = {
        title,
        completed: false,
        createdAt: new Date().toISOString()
      };

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newTodo),
      });

      if (!response.ok) {
        throw new Error('Failed to add todo');
      }

      const createdTodo = await response.json();
      setTodos(prev => [...prev, createdTodo]);
    } catch (err) {
      setError(err.message);
    }
  };

  const updateTodo = async (id, updates) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error('Failed to update todo');
      }

      const updatedTodo = await response.json();
      setTodos(prev => prev.map(todo =>
        todo.id === id ? updatedTodo : todo
      ));
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteTodo = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete todo');
      }

      setTodos(prev => prev.filter(todo => todo.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleTodo = async (id) => {
    const todo = todos.find(t => t.id === id);
    if (todo) {
      await updateTodo(id, { completed: !todo.completed });
    }
  };

  const editTodo = async (id, newTitle) => {
    await updateTodo(id, { title: newTitle });
  };

  // Фильтрация и сортировка
  const filteredAndSortedTodos = todos
    .filter(todo =>
      todo.title.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortAlphabetical) {
        return a.title.localeCompare(b.title);
      }
      return (b.id || 0) - (a.id || 0);
    });

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="todo-list-container">
      <div className="controls">
        <SearchBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />
        <button
          className={`sort-btn ${sortAlphabetical ? 'active' : ''}`}
          onClick={() => setSortAlphabetical(!sortAlphabetical)}
        >
          {sortAlphabetical ? '✓ Сортировка А-Я' : 'Сортировка А-Я'}
        </button>
      </div>

      <TodoForm onAdd={addTodo} />

      {error && <div className="error">Ошибка: {error}</div>}

      <div className="todo-list">
        {filteredAndSortedTodos.map(todo => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={toggleTodo}
            onEdit={editTodo}
            onDelete={deleteTodo}
          />
        ))}
        {filteredAndSortedTodos.length === 0 && !loading && (
          <div className="empty-state">
            {searchTerm ? 'Задачи не найдены.' : 'Задач пока нет. Добавьте первую!'}
          </div>
        )}
      </div>
    </div>
  );
};

export default TodoList;
