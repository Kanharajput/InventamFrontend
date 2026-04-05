import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { 
  Ticket, 
  Search, 
  Loader2, 
  Plus, 
  ChevronRight, 
  AlertCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft
} from 'lucide-react';

const StatusBadge = ({ status }) => {
  const styles = {
    OPEN: 'bg-blue-100 text-blue-700 border-blue-200',
    IN_PROGRESS: 'bg-amber-100 text-amber-700 border-amber-200',
    DONE: 'bg-green-100 text-green-700 border-green-200',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${styles[status]}`}>
      {status.replace('_', ' ')}
    </span>
  );
};

const PriorityBadge = ({ priority }) => {
  const styles = {
    LOW: 'text-slate-500',
    MEDIUM: 'text-amber-500',
    HIGH: 'text-red-500',
  };
  return (
    <span className={`flex items-center gap-1 text-xs font-semibold uppercase tracking-wider ${styles[priority]}`}>
      <AlertCircle className="h-3 w-3" />
      {priority}
    </span>
  );
};

const IssueList = () => {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [issues, setIssues] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newIssue, setNewIssue] = useState({ title: '', description: '', priority: 'LOW', assigned_to: '' });

  const fetchProjectAndIssues = async () => {
    try {
      setLoading(true);
      const [projResp, issuesResp, usersResp] = await Promise.all([
        api.getProject(projectId),
        api.getIssues(projectId, 1, 50, search),
        api.getUsers()
      ]);
      setProject(projResp.data);
      setIssues(issuesResp.data.items);
      setUsers(usersResp.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectAndIssues();
  }, [projectId, search]);

  const handleCreateIssue = async (e) => {
    e.preventDefault();
    if (!newIssue.assigned_to) {
      alert("Please assign a user");
      return;
    }
    try {
      await api.createIssue({ ...newIssue, project_id: projectId });
      setNewIssue({ title: '', description: '', priority: 'LOW', assigned_to: '' });
      setShowCreate(false);
      fetchProjectAndIssues();
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusChange = async (issueId, newStatus) => {
    try {
      await api.updateIssueStatus(issueId, newStatus);
      fetchProjectAndIssues();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssignChange = async (issueId, userId) => {
    try {
      await api.assignIssue(issueId, userId);
      fetchProjectAndIssues();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && !project) return <div className="flex justify-center py-20"><Loader2 className="animate-spin h-8 w-8 text-primary-600" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-slate-500 hover:text-primary-600 transition-colors">
        <ArrowLeft className="h-4 w-4" />
        <Link to="/">Back to Projects</Link>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{project?.name} - Issues</h1>
          <p className="text-slate-500 truncate max-w-lg">{project?.description}</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search issues..."
              className="pl-10 pr-4 py-2 w-full border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 transition-all"
            />
          </div>
          <button 
            onClick={() => setShowCreate(!showCreate)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm"
          >
            <Plus className="h-4 w-4" />
            New Issue
          </button>
        </div>
      </div>

      {showCreate && (
        <form onSubmit={handleCreateIssue} className="bg-white p-6 rounded-xl border border-primary-100 shadow-sm space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
          <h3 className="font-bold text-slate-900">Create New Issue</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Title</label>
              <input
                required
                value={newIssue.title}
                onChange={(e) => setNewIssue({...newIssue, title: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:ring-2 focus:ring-primary-500"
                placeholder="Issue title"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Priority</label>
              <select
                value={newIssue.priority}
                onChange={(e) => setNewIssue({...newIssue, priority: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:ring-2 focus:ring-primary-500 bg-white"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Assignee</label>
              <select
                required
                value={newIssue.assigned_to}
                onChange={(e) => setNewIssue({...newIssue, assigned_to: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:ring-2 focus:ring-primary-500 bg-white"
              >
                <option value="">Select Assignee</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2 space-y-1">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</label>
              <textarea
                value={newIssue.description}
                onChange={(e) => setNewIssue({...newIssue, description: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm focus:ring-2 focus:ring-primary-500 min-h-[80px]"
                placeholder="Describe the issue..."
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-md text-sm font-medium hover:bg-primary-700">Create Issue</button>
          </div>
        </form>
      )}

      {loading && issues.length === 0 ? (
        <div className="flex justify-center items-center py-20"><Loader2 className="animate-spin h-8 w-8 text-primary-500" /></div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Issue</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Assignee</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Priority</th>
                <th className="relative px-6 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {issues.map((issue) => (
                <tr key={issue.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link to={`/issues/${issue.id}`} className="flex flex-col">
                      <span className="text-sm font-bold text-slate-900 group-hover:text-primary-600 transition-colors">{issue.title}</span>
                      <span className="text-xs text-slate-500 truncate max-w-xs">{issue.description}</span>
                    </Link>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={issue.status}
                      onChange={(e) => handleStatusChange(issue.id, e.target.value)}
                      className="bg-transparent border-none text-sm p-0 focus:ring-0 cursor-pointer"
                    >
                      <option value="OPEN">Open</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="DONE">Done</option>
                    </select>
                    <div className="mt-1"><StatusBadge status={issue.status} /></div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={issue.assigned_to}
                      onChange={(e) => handleAssignChange(issue.id, e.target.value)}
                      className="bg-transparent border-none text-sm p-0 focus:ring-0 cursor-pointer font-medium text-slate-700 hover:text-primary-600"
                    >
                      {users.map(u => (
                        <option key={u.id} value={u.id}>{u.name}</option>
                      ))}
                    </select>
                    <div className="text-xs text-slate-400">Current: {issue.assignee?.name || 'Loading...'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <PriorityBadge priority={issue.priority} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <Link to={`/issues/${issue.id}`} className="text-slate-400 hover:text-primary-600 transition-colors">
                      <ChevronRight className="h-5 w-5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {issues.length === 0 && (
            <div className="text-center py-12">
              <Ticket className="mx-auto h-12 w-12 text-slate-200" />
              <p className="mt-2 text-slate-500">No issues found.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default IssueList;
