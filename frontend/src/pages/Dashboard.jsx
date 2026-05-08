import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import TaskModal from '../components/TaskModal';

function formatDate(dateStr) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function isDueOverdue(dateStr) {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date();
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);

  const fetchTasks = useCallback(async (pg = page, f = filter) => {
    setLoading(true);
    try {
      const params = { page: pg, per_page: 8 };
      if (f !== 'All') params.status = f;
      const { data } = await api.get('/tasks/', { params });
      setTasks(data.tasks);
      setTotal(data.total);
      setTotalPages(data.total_pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, filter]);

  const fetchStats = useCallback(async () => {
    try {
      const [all, pending, completed] = await Promise.all([
        api.get('/tasks/', { params: { page: 1, per_page: 1 } }),
        api.get('/tasks/', { params: { page: 1, per_page: 1, status: 'Pending' } }),
        api.get('/tasks/', { params: { page: 1, per_page: 1, status: 'Completed' } }),
      ]);
      setStats({ total: all.data.total, pending: pending.data.total, completed: completed.data.total });
    } catch (_) {}
  }, []);

  useEffect(() => { fetchTasks(page, filter); }, [page, filter]);
  useEffect(() => { fetchStats(); }, [tasks]);

  const handleFilterChange = (f) => { setFilter(f); setPage(1); };

  const handleLogout = () => { logout(); navigate('/login'); };

  const openCreate = () => { setEditTask(null); setModalOpen(true); };
  const openEdit = (task) => { setEditTask(task); setModalOpen(true); };

  const handleSave = async (payload) => {
    if (editTask) {
      await api.put(`/tasks/${editTask.id}`, payload);
    } else {
      await api.post('/tasks/', payload);
    }
    fetchTasks(page, filter);
    fetchStats();
  };

  const handleToggleStatus = async (task) => {
    const newStatus = task.status === 'Pending' ? 'Completed' : 'Pending';
    await api.put(`/tasks/${task.id}`, { status: newStatus });
    fetchTasks(page, filter);
    fetchStats();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    await api.delete(`/tasks/${id}`);
    fetchTasks(page, filter);
    fetchStats();
  };

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">Task<span>Flow</span></div>
        <div className="sidebar-user">
          <div className="sidebar-user-name">{user?.name}</div>
          <div className="sidebar-user-email">{user?.email}</div>
        </div>
        <nav className="sidebar-nav">
          {['All', 'Pending', 'Completed'].map(f => (
            <button
              key={f}
              onClick={() => handleFilterChange(f)}
              style={{
                display: 'block', width: '100%', textAlign: 'left',
                padding: '9px 12px', marginBottom: '4px',
                borderRadius: '8px', border: 'none', cursor: 'pointer',
                fontFamily: 'inherit', fontSize: '14px', fontWeight: '500',
                background: filter === f ? 'rgba(91,141,239,0.15)' : 'transparent',
                color: filter === f ? 'var(--accent)' : 'var(--text-muted)',
                transition: 'all 0.15s',
              }}
            >
              {f === 'All' ? '📋' : f === 'Pending' ? '⏳' : '✅'} &nbsp;{f}
            </button>
          ))}
        </nav>
        <div className="sidebar-logout">
          <button className="btn btn-ghost" style={{ width: '100%', fontSize: '13px' }} onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="main-content">
        <header className="topbar">
          <h1 className="topbar-title">
            {filter === 'All' ? 'All Tasks' : `${filter} Tasks`}
            <span style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 400, marginLeft: '10px' }}>
              {total} task{total !== 1 ? 's' : ''}
            </span>
          </h1>
          <button className="btn btn-primary" style={{ width: 'auto' }} onClick={openCreate}>
            + New Task
          </button>
        </header>

        <div className="page-body">
          {/* Stats */}
          <div className="stats-grid">
            <div className="stat-card total">
              <div className="stat-label">Total Tasks</div>
              <div className="stat-value">{stats.total}</div>
            </div>
            <div className="stat-card pending">
              <div className="stat-label">Pending</div>
              <div className="stat-value">{stats.pending}</div>
            </div>
            <div className="stat-card done">
              <div className="stat-label">Completed</div>
              <div className="stat-value">{stats.completed}</div>
            </div>
          </div>

          {/* Filter chips (mobile) */}
          <div className="filters-bar" style={{ display: 'none' }}>
            {['All', 'Pending', 'Completed'].map(f => (
              <button key={f} className={`filter-chip ${filter === f ? 'active' : ''}`} onClick={() => handleFilterChange(f)}>{f}</button>
            ))}
          </div>

          {/* Task list */}
          {loading ? (
            <div className="loading"><div className="spinner" />Loading tasks…</div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <div className="empty-title">No tasks found</div>
              <p className="empty-desc">
                {filter !== 'All' ? `No ${filter.toLowerCase()} tasks.` : 'Create your first task to get started.'}
              </p>
              {filter === 'All' && (
                <button className="btn btn-primary" style={{ width: 'auto' }} onClick={openCreate}>
                  + Create Task
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="tasks-list">
                {tasks.map(task => (
                  <div key={task.id} className={`task-card ${task.status === 'Completed' ? 'completed' : ''}`}>
                    <button
                      className={`task-check ${task.status === 'Completed' ? 'checked' : ''}`}
                      onClick={() => handleToggleStatus(task)}
                      title="Toggle status"
                    >
                      {task.status === 'Completed' && (
                        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                          <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                    </button>

                    <div className="task-body">
                      <div className="task-title">{task.title}</div>
                      {task.description && <div className="task-desc">{task.description}</div>}
                      <div className="task-meta">
                        <span className={`badge ${task.status === 'Completed' ? 'badge-completed' : 'badge-pending'}`}>
                          {task.status}
                        </span>
                        {task.due_date && (
                          <span className="badge badge-due" style={isDueOverdue(task.due_date) && task.status !== 'Completed' ? { color: 'var(--red)', borderColor: 'rgba(248,113,113,0.3)' } : {}}>
                            📅 {formatDate(task.due_date)}
                            {isDueOverdue(task.due_date) && task.status !== 'Completed' && ' · Overdue'}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="task-actions">
                      <button className="btn btn-icon btn-sm" onClick={() => openEdit(task)} title="Edit">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      <button className="btn btn-icon btn-sm btn-danger" onClick={() => handleDelete(task.id)} title="Delete">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination">
                  <button className="page-btn" onClick={() => setPage(p => p - 1)} disabled={page === 1}>‹</button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button key={p} className={`page-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
                  ))}
                  <button className="page-btn" onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>›</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {modalOpen && (
        <TaskModal
          task={editTask}
          onSave={handleSave}
          onClose={() => { setModalOpen(false); setEditTask(null); }}
        />
      )}
    </div>
  );
}
