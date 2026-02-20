import { taskAPI } from '../services/api';
import '../styles/TaskList.css';

export const TaskList = ({ tasks, onTasksUpdate, loading }) => {
  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const response = await taskAPI.updateTask(taskId, { status: newStatus });
      if (response.data.success) {
        const updatedTasks = tasks.map(t =>
          t._id === taskId ? { ...t, status: newStatus } : t
        );
        onTasksUpdate(updatedTasks);
      }
    } catch (err) {
      console.error('Error updating task status:', err);
    }
  };

  const handlePriorityChange = async (taskId, newPriority) => {
    try {
      const response = await taskAPI.updateTask(taskId, { priority: newPriority });
      if (response.data.success) {
        const updatedTasks = tasks.map(t =>
          t._id === taskId ? { ...t, priority: newPriority } : t
        );
        onTasksUpdate(updatedTasks);
      }
    } catch (err) {
      console.error('Error updating task priority:', err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        const response = await taskAPI.deleteTask(taskId);
        if (response.data.success) {
          const updatedTasks = tasks.filter(t => t._id !== taskId);
          onTasksUpdate(updatedTasks);
        }
      } catch (err) {
        console.error('Error deleting task:', err);
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const isOverdue = (dueDate, status) => {
    if (!dueDate || status === 'completed') return false;
    return new Date(dueDate) < new Date();
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return '#e74c3c';
      case 'medium':
        return '#f39c12';
      case 'low':
        return '#27ae60';
      default:
        return '#95a5a6';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return '#27ae60';
      case 'in-progress':
        return '#3498db';
      case 'pending':
        return '#f39c12';
      default:
        return '#95a5a6';
    }
  };

  const getStatusDisplay = (status) => {
    switch (status) {
      case 'in-progress':
        return 'In Progress';
      case 'pending':
        return 'Pending';
      case 'completed':
        return 'Completed';
      default:
        return status;
    }
  };

  return (
    <section className="task-list-section">
      <h2>Your Tasks</h2>

      {!tasks || tasks.length === 0 ? (
        <div className="empty-state">
          <p>📭 No tasks yet. Create one to get started!</p>
        </div>
      ) : (
        <div className="task-list-container">
          {tasks.map(task => (
            <div
              key={task._id}
              className={`task-card status-${task.status}`}
            >
              <div className="task-card-header">
                <div className="task-title-section">
                  <h3 className="task-title">{task.title}</h3>
                  <div className="task-badges">
                    <span
                      className="priority-badge"
                      style={{ backgroundColor: getPriorityColor(task.priority) }}
                      title={`Priority: ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}`}
                    >
                      {task.priority.charAt(0).toUpperCase()}
                    </span>
                    <span
                      className={`status-badge ${isOverdue(task.dueDate, task.status) ? 'overdue' : ''}`}
                      style={{ backgroundColor: getStatusColor(task.status) }}
                    >
                      {getStatusDisplay(task.status)}
                    </span>
                    {isOverdue(task.dueDate, task.status) && (
                      <span className="overdue-badge">⚠️ Overdue</span>
                    )}
                  </div>
                </div>
                <button
                  className="delete-button"
                  onClick={() => handleDeleteTask(task._id)}
                  title="Delete task"
                >
                  ✕
                </button>
              </div>

              {task.description && (
                <p className="task-description">{task.description}</p>
              )}

              <div className="task-metadata">
                {task.dueDate && (
                  <div className="metadata-item">
                    <span className="metadata-label">Due:</span>
                    <span className={`metadata-value ${isOverdue(task.dueDate, task.status) ? 'overdue' : ''}`}>
                      {formatDate(task.dueDate)}
                    </span>
                  </div>
                )}
                {task.createdAt && (
                  <div className="metadata-item">
                    <span className="metadata-label">Created:</span>
                    <span className="metadata-value">
                      {new Date(task.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>

              <div className="task-controls">
                <div className="control-group">
                  <label htmlFor={`priority-${task._id}`}>Priority:</label>
                  <select
                    id={`priority-${task._id}`}
                    value={task.priority}
                    onChange={(e) => handlePriorityChange(task._id, e.target.value)}
                    className="priority-select"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div className="control-group">
                  <label htmlFor={`status-${task._id}`}>Status:</label>
                  <select
                    id={`status-${task._id}`}
                    value={task.status}
                    onChange={(e) => handleStatusChange(task._id, e.target.value)}
                    className="status-select"
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default TaskList;
