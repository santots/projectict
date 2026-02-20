import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { taskAPI } from '../services/api';
import AddTaskForm from './AddTaskForm';
import TaskList from './TaskList';
import '../styles/Dashboard.css';

export const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  // Fetch tasks on component mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setFetching(true);
      const response = await taskAPI.getTasks();
      if (response.data.success) {
        setTasks(response.data.tasks || []);
      }
    } catch (err) {
      console.error('Error fetching tasks:', err);
      // Fallback to localStorage if API fails
      const savedTasks = localStorage.getItem(`tasks_${user?.id}`);
      if (savedTasks) {
        setTasks(JSON.parse(savedTasks));
      }
    } finally {
      setFetching(false);
    }
  };

  const handleAddTask = (newTask) => {
    setTasks([newTask, ...tasks]);
  };

  const handleTasksUpdate = (updatedTasks) => {
    setTasks(updatedTasks);
  };

  const handleLogout = async () => {
    setLoading(true);
    const result = await logout();
    if (result.success) {
      navigate('/login');
    }
    setLoading(false);
  };

  const completedCount = tasks.filter(task => task.status === 'completed').length;
  const pendingCount = tasks.filter(task => task.status === 'pending').length;
  const inProgressCount = tasks.filter(task => task.status === 'in-progress').length;

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Task Management Dashboard</h1>
          <div className="user-info">
            <span className="user-name">Welcome, {user?.name}!</span>
            <button
              onClick={handleLogout}
              className="logout-button"
              disabled={loading}
            >
              {loading ? 'Logging out...' : 'Logout'}
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-content">
          <section className="task-stats">
            <div className="stat-card">
              <h3>Total Tasks</h3>
              <p className="stat-number">{tasks.length}</p>
            </div>
            <div className="stat-card">
              <h3>In Progress</h3>
              <p className="stat-number">{inProgressCount}</p>
            </div>
            <div className="stat-card">
              <h3>Completed</h3>
              <p className="stat-number">{completedCount}</p>
            </div>
            <div className="stat-card">
              <h3>Pending</h3>
              <p className="stat-number">{pendingCount}</p>
            </div>
          </section>

          {error && <div className="error-message">{error}</div>}

          <AddTaskForm onTaskAdded={handleAddTask} />

          {fetching ? (
            <section className="task-list-section">
              <h2>Your Tasks</h2>
              <div className="empty-state">
                <p>Loading tasks... ⏳</p>
              </div>
            </section>
          ) : (
            <TaskList
              tasks={tasks}
              onTasksUpdate={handleTasksUpdate}
              loading={loading}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
