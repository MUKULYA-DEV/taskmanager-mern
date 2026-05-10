import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  // Forms State
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  
  // New Project State
  const [projectName, setProjectName] = useState('');
  const [projectDesc, setProjectDesc] = useState('');
  const [projectMembers, setProjectMembers] = useState([]);

  // New Task State
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskProject, setTaskProject] = useState('');
  const [taskAssignee, setTaskAssignee] = useState('');

  const fetchData = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const [tasksRes, projectsRes] = await Promise.all([
        axios.get('/api/tasks', config),
        axios.get('/api/projects', config)
      ]);
      setTasks(tasksRes.data);
      setProjects(projectsRes.data);

      if (user.role === 'Admin') {
        const usersRes = await axios.get('/api/users', config);
        setUsers(usersRes.data);
      }
    } catch (error) {
      console.error('Error fetching data', error);
    }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post('/api/projects', {
        name: projectName,
        description: projectDesc,
        members: projectMembers
      }, config);
      setShowProjectForm(false);
      setProjectName('');
      setProjectDesc('');
      setProjectMembers([]);
      fetchData();
    } catch (error) {
      console.error(error);
      alert('Error creating project');
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post('/api/tasks', {
        title: taskTitle,
        description: taskDesc,
        dueDate: taskDueDate,
        project: taskProject,
        assignedTo: taskAssignee
      }, config);
      setShowTaskForm(false);
      setTaskTitle('');
      setTaskDesc('');
      setTaskDueDate('');
      setTaskProject('');
      setTaskAssignee('');
      fetchData();
    } catch (error) {
      console.error(error);
      alert('Error creating task');
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.put(`/api/tasks/${taskId}/status`, { status: newStatus }, config);
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const overdueTasks = tasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'Done');

  const stats = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === 'To Do').length,
    inProgress: tasks.filter(t => t.status === 'In Progress').length,
    done: tasks.filter(t => t.status === 'Done').length,
    overdue: overdueTasks.length
  };

  return (
    <div className="layout-container animate-fade-in">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Welcome back, {user?.name} ({user?.role})</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          {user?.role === 'Admin' && (
            <>
              <button onClick={() => setShowProjectForm(!showProjectForm)} className="btn-primary" style={{ background: '#10b981' }}>
                + Project
              </button>
              <button onClick={() => setShowTaskForm(!showTaskForm)} className="btn-primary" style={{ background: '#3b82f6' }}>
                + Task
              </button>
            </>
          )}
          <button onClick={logout} className="btn-primary" style={{ background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
            Logout
          </button>
        </div>
      </header>

      {/* Admin Action Forms */}
      {showProjectForm && (
        <div className="glass-panel" style={{ marginBottom: '24px' }}>
          <h3>Create New Project</h3>
          <form onSubmit={handleCreateProject} style={{ marginTop: '16px', display: 'grid', gap: '16px' }}>
            <input type="text" placeholder="Project Name" className="input-field" value={projectName} onChange={e => setProjectName(e.target.value)} required />
            <input type="text" placeholder="Description" className="input-field" value={projectDesc} onChange={e => setProjectDesc(e.target.value)} />
            <select multiple className="input-field" style={{ height: '80px' }} value={projectMembers} onChange={e => setProjectMembers(Array.from(e.target.selectedOptions, option => option.value))}>
              {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
            </select>
            <button type="submit" className="btn-primary">Save Project</button>
          </form>
        </div>
      )}

      {showTaskForm && (
        <div className="glass-panel" style={{ marginBottom: '24px' }}>
          <h3>Create New Task</h3>
          <form onSubmit={handleCreateTask} style={{ marginTop: '16px', display: 'grid', gap: '16px' }}>
            <input type="text" placeholder="Task Title" className="input-field" value={taskTitle} onChange={e => setTaskTitle(e.target.value)} required />
            <input type="text" placeholder="Description" className="input-field" value={taskDesc} onChange={e => setTaskDesc(e.target.value)} />
            <input type="date" className="input-field" value={taskDueDate} onChange={e => setTaskDueDate(e.target.value)} required />
            <select className="input-field" value={taskProject} onChange={e => setTaskProject(e.target.value)} required>
              <option value="">Select Project</option>
              {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
            <select className="input-field" value={taskAssignee} onChange={e => setTaskAssignee(e.target.value)} required>
              <option value="">Assign To User</option>
              {users.map(u => <option key={u._id} value={u._id}>{u.name}</option>)}
            </select>
            <button type="submit" className="btn-primary">Save Task</button>
          </form>
        </div>
      )}

      {/* Stats Board */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '24px', marginBottom: '40px' }}>
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <h3 style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>Total Tasks</h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary)' }}>{stats.total}</div>
        </div>
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <h3 style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>To Do</h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--warning)' }}>{stats.todo}</div>
        </div>
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <h3 style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>In Progress</h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#8b5cf6' }}>{stats.inProgress}</div>
        </div>
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <h3 style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>Done</h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--success)' }}>{stats.done}</div>
        </div>
        <div className="glass-panel" style={{ textAlign: 'center', border: '1px solid var(--danger)' }}>
          <h3 style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>Overdue</h3>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--danger)' }}>{stats.overdue}</div>
        </div>
      </div>

      {/* Lists Container */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
        
        {/* Tasks List */}
        <div>
          <h2 style={{ marginBottom: '16px' }}>{user?.role === 'Admin' ? 'All Team Tasks' : 'Your Tasks'}</h2>
          <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
            {tasks.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)' }}>No tasks assigned.</div>
            ) : (
              <ul style={{ listStyle: 'none' }}>
                {tasks.map(task => {
                  const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'Done';
                  return (
                    <li key={task._id} style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h4 style={{ marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {task.title}
                          {isOverdue && <span style={{ fontSize: '0.7rem', background: 'var(--danger)', color: 'white', padding: '2px 6px', borderRadius: '4px' }}>OVERDUE</span>}
                        </h4>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Project: {task.project?.name || 'N/A'}</div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                          Assignee: {task.assignedTo?.name || 'Unassigned'}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Due: {new Date(task.dueDate).toLocaleDateString()}</div>
                      </div>
                      <select 
                        value={task.status}
                        onChange={(e) => handleStatusChange(task._id, e.target.value)}
                        style={{ 
                          padding: '6px 12px', 
                          borderRadius: '8px', 
                          background: 'rgba(0,0,0,0.2)',
                          color: task.status === 'Done' ? 'var(--success)' : task.status === 'In Progress' ? '#c4b5fd' : 'var(--warning)',
                          border: '1px solid var(--border-color)',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="To Do" style={{ color: 'black' }}>To Do</option>
                        <option value="In Progress" style={{ color: 'black' }}>In Progress</option>
                        <option value="Done" style={{ color: 'black' }}>Done</option>
                      </select>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Projects List */}
        <div>
          <h2 style={{ marginBottom: '16px' }}>{user?.role === 'Admin' ? 'All Projects' : 'Projects'}</h2>
          <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
            {projects.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)' }}>No projects found.</div>
            ) : (
              <ul style={{ listStyle: 'none' }}>
                {projects.map(project => (
                  <li key={project._id} style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-color)' }}>
                    <h4 style={{ marginBottom: '4px' }}>{project.name}</h4>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{project.description}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: '8px' }}>
                      Members: {project.members?.length || 0}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
