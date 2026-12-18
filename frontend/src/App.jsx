import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api/items';

function App() {
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState('');
  const [type, setType] = useState('task');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('General');
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');

  // Load items from backend
  const fetchItems = async () => {
    try {
      const url = filter === 'all' ? API_URL : `${API_URL}?type=${filter}`;
      const res = await axios.get(url);
      setItems(res.data);
    } catch (err) {
      setError('Failed to connect to backend. Make sure server.js is running!');
    }
  };

  useEffect(() => {
    fetchItems();
  }, [filter]);

  // Add new task or expense
  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    if (title.trim().length < 2) {
      setError('Title must be at least 2 characters long.');
      return;
    }
    try {
      await axios.post(API_URL, {
        title,
        type,
        amount: type === 'expense' ? Number(amount) || 0 : 0,
        category
      });
      setTitle('');
      setAmount('');
      fetchItems();
    } catch (err) {
      setError(err.response?.data?.error || 'Error adding item.');
    }
  };

  // Toggle completed status
  const toggleStatus = async (item) => {
    const newStatus = item.status === 'pending' ? 'completed' : 'pending';
    await axios.put(`${API_URL}/${item._id}`, { status: newStatus });
    fetchItems();
  };

  // Delete item
  const handleDelete = async (id) => {
    await axios.delete(`${API_URL}/${id}`);
    fetchItems();
  };

  // Calculate total expense
  const totalExpense = items
    .filter((i) => i.type === 'expense')
    .reduce((sum, i) => sum + (i.amount || 0), 0);

  return (
    <div className="container">
      <header>
        <h1>Smart Task & Expense Tracker</h1>
        <p className="subtitle">MERN Stack Mini Project</p>
      </header>

      {/* Summary Cards */}
      <div className="stats">
        <div className="card">
          <h3>Total Items</h3>
          <p>{items.length}</p>
        </div>
        <div className="card">
          <h3>Total Expenses</h3>
          <p>₹{totalExpense.toFixed(2)}</p>
        </div>
      </div>

      {/* Add Form */}
      <form className="form" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder="Enter task or expense title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="task">Task</option>
          <option value="expense">Expense</option>
        </select>
        {type === 'expense' && (
          <input
            type="number"
            placeholder="Amount (₹)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min="0"
          />
        )}
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="General">General</option>
          <option value="Study">Study</option>
          <option value="Work">Work</option>
          <option value="Food">Food</option>
          <option value="Travel">Travel</option>
        </select>
        <button type="submit">Add</button>
      </form>

      {error && <p className="error">{error}</p>}

      {/* Filters */}
      <div className="filters">
        <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
        <button className={filter === 'task' ? 'active' : ''} onClick={() => setFilter('task')}>Tasks</button>
        <button className={filter === 'expense' ? 'active' : ''} onClick={() => setFilter('expense')}>Expenses</button>
      </div>

      {/* Items List */}
      <ul className="list">
        {items.length === 0 ? (
          <p className="empty">No items yet. Add your first task or expense above!</p>
        ) : (
          items.map((item) => (
            <li key={item._id} className={`item ${item.status === 'completed' ? 'done' : ''}`}>
              <div className="item-info" onClick={() => toggleStatus(item)}>
                <span className="badge">{item.type}</span>
                <strong>{item.title}</strong>
                <span className="category">({item.category})</span>
                {item.type === 'expense' && <span className="amount">₹{item.amount}</span>}
              </div>
              <div className="actions">
                <button className="toggle-btn" onClick={() => toggleStatus(item)}>
                  {item.status === 'completed' ? 'Undo' : 'Done'}
                </button>
                <button className="delete-btn" onClick={() => handleDelete(item._id)}>Delete</button>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

export default App;