const API_URL = import.meta.env.VITE_API_URL;

const getHeaders = () => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (response) => {
  const data = await response.json();
  if (!response.ok) {
    const error = (data && data.message) || response.statusText;
    throw new Error(error);
  }
  return data;
};

export const api = {
  // Auth
  login: async (email, password) => {
    // Standard OAuth2 flow expects form-encoded data for /token
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);

    const response = await fetch(`${API_URL}/users/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData,
    });
    return handleResponse(response);
  },

  register: async (userData) => {
    const response = await fetch(`${API_URL}/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    return handleResponse(response);
  },

  getUsers: async () => {
    const response = await fetch(`${API_URL}/users/`, {
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  getMe: async () => {
    const response = await fetch(`${API_URL}/users/me`, {
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  // Projects
  getProjects: async (page = 1, size = 10, search = '') => {
    const url = new URL(`${API_URL}/projects/`);
    url.searchParams.append('page', page);
    url.searchParams.append('size', size);
    if (search) url.searchParams.append('search', search);

    const response = await fetch(url.toString(), {
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  getProject: async (id) => {
    const response = await fetch(`${API_URL}/projects/${id}`, {
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  createProject: async (projectData) => {
    const response = await fetch(`${API_URL}/projects/`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(projectData),
    });
    return handleResponse(response);
  },

  // Issues
  getIssues: async (projectId, page = 1, size = 10, search = '') => {
    const url = new URL(`${API_URL}/projects/${projectId}/issues`);
    url.searchParams.append('page', page);
    url.searchParams.append('size', size);
    if (search) url.searchParams.append('search', search);

    const response = await fetch(url.toString(), {
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  getIssue: async (id) => {
    const response = await fetch(`${API_URL}/issues/${id}`, {
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  createIssue: async (issueData) => {
    const response = await fetch(`${API_URL}/issues`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(issueData),
    });
    return handleResponse(response);
  },

  updateIssueStatus: async (issueId, status) => {
    const response = await fetch(`${API_URL}/issues/${issueId}/status`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    });
    return handleResponse(response);
  },

  assignIssue: async (issueId, userId) => {
    const response = await fetch(`${API_URL}/issues/${issueId}/assign`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ assigned_to: userId }),
    });
    return handleResponse(response);
  },

  // Comments
  getComments: async (issueId) => {
    const response = await fetch(`${API_URL}/issues/${issueId}/comments`, {
      headers: getHeaders(),
    });
    return handleResponse(response);
  },

  addComment: async (issueId, message) => {
    const response = await fetch(`${API_URL}/issues/${issueId}/comments`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ message }),
    });
    return handleResponse(response);
  },
};
