import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

// ─── MAIN SHELL ───────────────────────────────────────────────────────────────
const ProjectHub = () => {
  const navigate = useNavigate();
  const accountType = localStorage.getItem('userRole');
  const userAlias = localStorage.getItem('displayName');

  const terminateSession = () => {
    localStorage.clear();
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Nav */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
              Team Task Manager
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {userAlias} &nbsp;·&nbsp;
              <span className={`font-semibold ${accountType === 'Admin' ? 'text-indigo-600' : 'text-emerald-600'}`}>
                {accountType}
              </span>
            </p>
          </div>
          <button
            onClick={terminateSession}
            className="bg-slate-900 hover:bg-slate-700 text-white text-sm px-4 py-2 rounded-lg transition-all font-semibold"
          >
            Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {accountType === 'Admin' ? <ManagerConsole /> : <TaskPortal />}
      </main>
    </div>
  );
};

// ─── ADMIN VIEW ────────────────────────────────────────────────────────────────
const ManagerConsole = () => {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  const [projectFields, setProjectFields] = useState({ name: '', description: '' });
  const [taskFields, setTaskFields] = useState({
    title: '', description: '', assignedTo: '', projectId: '', dueDate: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [pRes, tRes] = await Promise.all([
        api.get('/projects'),
        api.get('/tasks')
      ]);
      setProjects(Array.isArray(pRes.data) ? pRes.data : []);
      setTasks(Array.isArray(tRes.data) ? tRes.data : []);

      // Try fetching users for assignment dropdown
      try {
        const uRes = await api.get('/users');
        setMembers(Array.isArray(uRes.data) ? uRes.data : []);
      } catch {
        // /users endpoint may not exist yet, that's ok
      }
    } catch (err) {
      console.error('Fetch error:', err);
    }
  };

  const createNewProject = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/projects', projectFields);
      setProjectFields({ name: '', description: '' });
      await fetchAll();
      alert('✅ Project created successfully!');
    } catch (err) {
      alert('❌ Could not create project: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const dispatchTask = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/tasks', taskFields);
      setTaskFields({ title: '', description: '', assignedTo: '', projectId: '', dueDate: '' });
      await fetchAll();
      alert('✅ Task assigned successfully!');
    } catch (err) {
      alert('❌ Task assignment failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const now = new Date();
  const overdueTasks = tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'Completed');
  const pendingTasks = tasks.filter(t => t.status === 'Pending');
  const completedTasks = tasks.filter(t => t.status === 'Completed');

  const tabs = ['overview', 'projects', 'tasks', 'assign'];

  return (
    <div>
      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Projects', value: projects.length, color: 'bg-indigo-50 text-indigo-700', border: 'border-indigo-200' },
          { label: 'Total Tasks', value: tasks.length, color: 'bg-slate-50 text-slate-700', border: 'border-slate-200' },
          { label: 'Pending', value: pendingTasks.length, color: 'bg-amber-50 text-amber-700', border: 'border-amber-200' },
          { label: 'Overdue', value: overdueTasks.length, color: 'bg-red-50 text-red-700', border: 'border-red-200' },
        ].map(stat => (
          <div key={stat.label} className={`${stat.color} border ${stat.border} rounded-2xl p-5`}>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-70">{stat.label}</p>
            <p className="text-4xl font-extrabold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all capitalize ${
              activeTab === tab
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab === 'assign' ? 'Assign Task' : tab}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-800">Recent Tasks</h2>
          {tasks.length === 0 ? (
            <EmptyState message="No tasks yet. Create one in the 'Assign Task' tab." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tasks.slice(0, 8).map(task => (
                <TaskCard key={task.id} task={task} showProject />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Projects Tab */}
      {activeTab === 'projects' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4">All Projects</h2>
            {projects.length === 0 ? (
              <EmptyState message="No projects yet. Create one below." />
            ) : (
              <div className="space-y-3">
                {projects.map(p => {
                  const projectTasks = tasks.filter(t => t.projectId === p.id);
                  const done = projectTasks.filter(t => t.status === 'Completed').length;
                  return (
                    <div key={p.id} className="flex items-start justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                      <div>
                        <p className="font-bold text-slate-800">{p.name}</p>
                        <p className="text-sm text-slate-500 mt-0.5">{p.description}</p>
                      </div>
                      <div className="text-right ml-4 shrink-0">
                        <p className="text-xs font-semibold text-slate-500">{done}/{projectTasks.length} done</p>
                        {projectTasks.length > 0 && (
                          <div className="w-24 h-1.5 bg-slate-200 rounded-full mt-1.5">
                            <div
                              className="h-1.5 bg-emerald-500 rounded-full"
                              style={{ width: `${(done / projectTasks.length) * 100}%` }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Create Project Form */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Create New Project</h2>
            <form onSubmit={createNewProject} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase">Project Title</label>
                <input
                  type="text"
                  placeholder="e.g. Q2 Launch"
                  required
                  value={projectFields.name}
                  onChange={e => setProjectFields({ ...projectFields, name: e.target.value })}
                  className="w-full p-3 mt-1 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase">Description</label>
                <textarea
                  placeholder="Outline the project goals..."
                  rows="3"
                  value={projectFields.description}
                  onChange={e => setProjectFields({ ...projectFields, description: e.target.value })}
                  className="w-full p-3 mt-1 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-50"
              >
                {loading ? 'Creating...' : 'Create Project'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* All Tasks Tab */}
      {activeTab === 'tasks' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4">All Tasks</h2>
          {tasks.length === 0 ? (
            <EmptyState message="No tasks yet." />
          ) : (
            <div className="space-y-3">
              {tasks.map(task => (
                <TaskCard key={task.id} task={task} showProject admin />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Assign Task Tab */}
      {activeTab === 'assign' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-xl">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Assign Task to Member</h2>
          <form onSubmit={dispatchTask} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase">Task Title</label>
              <input
                type="text"
                placeholder="Task headline"
                required
                value={taskFields.title}
                onChange={e => setTaskFields({ ...taskFields, title: e.target.value })}
                className="w-full p-3 mt-1 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase">Description</label>
              <textarea
                placeholder="Briefly describe the requirements..."
                rows="3"
                value={taskFields.description}
                onChange={e => setTaskFields({ ...taskFields, description: e.target.value })}
                className="w-full p-3 mt-1 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase">Due Date</label>
              <input
                type="date"
                value={taskFields.dueDate}
                onChange={e => setTaskFields({ ...taskFields, dueDate: e.target.value })}
                className="w-full p-3 mt-1 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase">Assign To</label>
                {members.length > 0 ? (
                  <select
                    required
                    value={taskFields.assignedTo}
                    onChange={e => setTaskFields({ ...taskFields, assignedTo: e.target.value })}
                    className="w-full p-3 mt-1 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                  >
                    <option value="">Select member...</option>
                    {members.filter(m => m.role === 'Member').map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="number"
                    placeholder="Member ID"
                    required
                    value={taskFields.assignedTo}
                    onChange={e => setTaskFields({ ...taskFields, assignedTo: e.target.value })}
                    className="w-full p-3 mt-1 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                  />
                )}
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase">Project</label>
                {projects.length > 0 ? (
                  <select
                    required
                    value={taskFields.projectId}
                    onChange={e => setTaskFields({ ...taskFields, projectId: e.target.value })}
                    className="w-full p-3 mt-1 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                  >
                    <option value="">Select project...</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="number"
                    placeholder="Project ID"
                    required
                    value={taskFields.projectId}
                    onChange={e => setTaskFields({ ...taskFields, projectId: e.target.value })}
                    className="w-full p-3 mt-1 bg-slate-50 border border-slate-200 rounded-lg outline-none"
                  />
                )}
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-colors disabled:opacity-50"
            >
              {loading ? 'Assigning...' : 'Assign Task'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

// ─── MEMBER VIEW ────────────────────────────────────────────────────────────────
const TaskPortal = () => {
  const [assignedList, setAssignedList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    syncTasks();
  }, []);

  const syncTasks = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/tasks');
      setAssignedList(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Data sync failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateProgress = async (id, currentStatus) => {
    const updatedStatus = currentStatus === 'Pending' ? 'Completed' : 'Pending';
    try {
      await api.patch(`/tasks/${id}`, { status: updatedStatus });
      syncTasks();
    } catch (err) {
      alert('Status update failed');
    }
  };

  const now = new Date();
  const overdueTasks = assignedList.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'Completed');
  const pendingTasks = assignedList.filter(t => t.status === 'Pending');
  const completedTasks = assignedList.filter(t => t.status === 'Completed');

  const filteredTasks = filter === 'All' ? assignedList
    : filter === 'Overdue' ? overdueTasks
    : assignedList.filter(t => t.status === filter);

  return (
    <div>
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Assigned', value: assignedList.length, color: 'bg-slate-50 text-slate-700', border: 'border-slate-200' },
          { label: 'Pending', value: pendingTasks.length, color: 'bg-amber-50 text-amber-700', border: 'border-amber-200' },
          { label: 'Completed', value: completedTasks.length, color: 'bg-emerald-50 text-emerald-700', border: 'border-emerald-200' },
          { label: 'Overdue', value: overdueTasks.length, color: 'bg-red-50 text-red-700', border: 'border-red-200' },
        ].map(stat => (
          <div key={stat.label} className={`${stat.color} border ${stat.border} rounded-2xl p-5`}>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-70">{stat.label}</p>
            <p className="text-4xl font-extrabold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['All', 'Pending', 'Completed', 'Overdue'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              filter === f
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {f}
            {f === 'Overdue' && overdueTasks.length > 0 && (
              <span className="ml-2 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                {overdueTasks.length}
              </span>
            )}
          </button>
        ))}
      </div>

      <h2 className="text-lg font-bold text-slate-800 mb-4">Work Queue</h2>

      {loading ? (
        <div className="text-center py-12 text-slate-400">Loading your tasks...</div>
      ) : filteredTasks.length === 0 ? (
        <EmptyState message={filter === 'All' ? 'Your queue is currently empty.' : `No ${filter.toLowerCase()} tasks.`} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTasks.map(task => {
            const isOverdue = task.dueDate && new Date(task.dueDate) < now && task.status !== 'Completed';
            return (
              <div
                key={task.id}
                className={`group p-6 bg-white border rounded-2xl transition-all hover:shadow-md ${
                  isOverdue ? 'border-red-300 bg-red-50' : 'border-slate-200 hover:border-indigo-300'
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-slate-900 text-lg group-hover:text-indigo-600 transition-colors">
                    {task.title}
                  </h3>
                  <span className={`text-[10px] uppercase tracking-widest font-black px-3 py-1 rounded-full ${
                    task.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {task.status}
                  </span>
                </div>

                {task.description && (
                  <p className="text-slate-600 text-sm mb-4 leading-relaxed">{task.description}</p>
                )}

                <div className="flex justify-between items-center pt-4 border-t border-slate-200">
                  <div className="space-y-0.5">
                    {task.Project?.name && (
                      <span className="text-[11px] font-bold text-slate-400 uppercase">
                        📁 {task.Project.name}
                      </span>
                    )}
                    {task.dueDate && (
                      <p className={`text-xs font-semibold ${isOverdue ? 'text-red-600' : 'text-slate-400'}`}>
                        {isOverdue ? '⚠️ Overdue: ' : '📅 Due: '}
                        {new Date(task.dueDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => updateProgress(task.id, task.status)}
                    className={`text-sm font-bold px-5 py-2 rounded-lg transition-all ${
                      task.status === 'Pending'
                        ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {task.status === 'Pending' ? 'Mark Done' : 'Reopen'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ─── SHARED COMPONENTS ─────────────────────────────────────────────────────────
const TaskCard = ({ task, showProject, admin }) => {
  const now = new Date();
  const isOverdue = task.dueDate && new Date(task.dueDate) < now && task.status !== 'Completed';

  return (
    <div className={`p-4 rounded-xl border flex justify-between items-start gap-4 ${
      isOverdue ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200'
    }`}>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-slate-800 truncate">{task.title}</p>
        {task.description && (
          <p className="text-sm text-slate-500 mt-0.5 truncate">{task.description}</p>
        )}
        <div className="flex gap-3 mt-2 flex-wrap">
          {showProject && task.Project?.name && (
            <span className="text-xs text-slate-400 font-semibold">📁 {task.Project.name}</span>
          )}
          {task.dueDate && (
            <span className={`text-xs font-semibold ${isOverdue ? 'text-red-600' : 'text-slate-400'}`}>
              {isOverdue ? '⚠️ Overdue' : `📅 ${new Date(task.dueDate).toLocaleDateString()}`}
            </span>
          )}
          {admin && task.User?.name && (
            <span className="text-xs text-slate-400 font-semibold">👤 {task.User.name}</span>
          )}
        </div>
      </div>
      <span className={`text-[10px] uppercase tracking-widest font-black px-3 py-1 rounded-full shrink-0 ${
        task.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
      }`}>
        {task.status}
      </span>
    </div>
  );
};

const EmptyState = ({ message }) => (
  <div className="text-center py-12 border-2 border-dashed border-slate-100 rounded-2xl">
    <p className="text-slate-400 font-medium">{message}</p>
  </div>
);

export default ProjectHub;