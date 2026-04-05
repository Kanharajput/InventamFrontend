import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { 
  Ticket, 
  ArrowLeft, 
  Loader2, 
  User, 
  Calendar, 
  MessageSquare, 
  Send,
  CheckCircle2,
  Clock,
  AlertCircle
} from 'lucide-react';

const IssueDetail = () => {
  const { issueId } = useParams();
  const [issue, setIssue] = useState(null);
  const [comments, setComments] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchIssueAndComments = async () => {
    try {
      setLoading(true);
      const [issueResp, commentsResp, usersResp] = await Promise.all([
        api.getIssue(issueId),
        api.getComments(issueId),
        api.getUsers()
      ]);
      setIssue(issueResp.data);
      setComments(commentsResp.data);
      setUsers(usersResp.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssueAndComments();
  }, [issueId]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      setSubmitting(true);
      await api.addComment(issueId, newComment);
      setNewComment('');
      const commentsResp = await api.getComments(issueId);
      setComments(commentsResp.data);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignChange = async (userId) => {
    try {
      await api.assignIssue(issueId, userId);
      fetchIssueAndComments();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin h-8 w-8 text-primary-600" /></div>;
  if (!issue) return <div className="text-center py-20 text-slate-500 font-bold">Issue not found.</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center gap-2 text-sm text-slate-500 hover:text-primary-600 transition-colors">
        <ArrowLeft className="h-4 w-4" />
        <Link to={`/projects/${issue.project_id}/issues`}>Back to Issue List</Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                  issue.status === 'DONE' ? 'bg-green-50 text-green-700 border-green-200' :
                  issue.status === 'IN_PROGRESS' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                  'bg-blue-50 text-blue-700 border-blue-200'
                }`}>
                  {issue.status.replace('_', ' ')}
                </span>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold border text-slate-600 border-slate-200`}>
                  {issue.priority} Priority
                </span>
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">{issue.title}</h1>
            </div>
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Ticket className="h-5 w-5" />
              <span className="font-mono">ISSUE-{issue.id}</span>
            </div>
          </div>

          <div className="py-6 border-y border-slate-100 prose prose-slate max-w-none">
            <p className="text-slate-700 leading-relaxed text-lg">
              {issue.description || 'No description provided.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span>Assigned to: </span>
              <select
                value={issue.assigned_to}
                onChange={(e) => handleAssignChange(e.target.value)}
                className="font-semibold text-slate-900 bg-transparent border-none p-0 focus:ring-0 cursor-pointer hover:text-primary-600 transition-colors"
              >
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
              <span className="text-xs text-slate-400">({issue.assignee?.name || 'Loading...'})</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>Created on: <span className="font-semibold text-slate-900">{new Date(issue.created_at).toLocaleDateString()}</span></span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <MessageSquare className="h-6 w-6 text-slate-400" />
          <h2 className="text-xl font-bold text-slate-900">Comments ({comments.length})</h2>
        </div>

        <form onSubmit={handleAddComment} className="relative">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="w-full p-4 pr-12 rounded-xl border border-slate-200 shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all resize-none min-h-[100px]"
          />
          <button
            type="submit"
            disabled={submitting || !newComment.trim()}
            className="absolute bottom-4 right-4 p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all disabled:opacity-50 disabled:grayscale"
          >
            {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          </button>
        </form>

        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm space-y-2 animate-in slide-in-from-bottom-2 duration-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-primary-50 flex items-center justify-center">
                    <User className="h-4 w-4 text-primary-600" />
                  </div>
                  <span className="text-sm font-bold text-slate-900">{comment.user?.name || `User ${comment.user_id}`}</span>
                </div>
                <span className="text-xs text-slate-400">{new Date(comment.created_at).toLocaleString()}</span>
              </div>
              <p className="text-slate-700 ml-10">{comment.message}</p>
            </div>
          ))}
          {comments.length === 0 && (
            <div className="text-center py-12 text-slate-400 italic">
              No comments yet. Be the first to say something!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IssueDetail;
