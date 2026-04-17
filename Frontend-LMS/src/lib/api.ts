import axios from 'axios';
import { toast } from 'sonner';

export const API_BASE_URL = "http://localhost:8080/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// 1. Request Interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 2. Response Interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.error || "Something went wrong";
    
    const isLoginRequest = error.config && error.config.url && error.config.url.includes("/auth/login");

    if ((error.response?.status === 401 || error.response?.status === 403) && !isLoginRequest) {
      localStorage.clear();
      window.location.href = "/login";
      toast.error("Session expired. Please login again.");
    } else {
      if (!isLoginRequest && error.response?.status !== 404) {
         toast.error(message);
      }
    }
    return Promise.reject(error);
  }
);

// --- API DEFINITIONS ---

export const auth = {
  login: async (credentials: any) => {
    const { data } = await api.post("/auth/login", credentials);
    if (data.accessToken) {
      localStorage.setItem("token", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);
      localStorage.setItem("role", data.role);
      localStorage.setItem("user", JSON.stringify({ 
        id: data.userId, 
        name: data.name, 
        email: data.email 
      }));
    }
    return data;
  },
  
  register: async (formData: FormData) => {
    return api.post("/auth/register", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  changePassword: async (data: any) => {
    return api.post("/auth/change-password", data);
  },

  logout: () => {
    localStorage.clear();
    window.location.href = "/login";
  }
};

export const books = {
  getAll: async (params?: any) => (await api.get("/books", { params })).data,
  getById: async (id: number) => (await api.get(`/books/${id}`)).data,
  add: async (bookData: any) => await api.post("/books", bookData),
  update: async (id: number, bookData: any) => await api.put(`/books/${id}`, bookData),
  delete: async (id: number) => await api.delete(`/books/${id}`),
};

export const loans = {
  // UPDATED: Points to IssueController
  getMyHistory: async (userId: number) => (await api.get(`/issues/student/${userId}`)).data,
  
  getAllActive: async () => (await api.get("/issues/active")).data,
  getAllOverdue: async () => (await api.get("/issues/overdue")).data,
  getAllReturned: async () => (await api.get("/issues/returned")).data,

  issue: async (bookId: number, memberId: number, days: number = 14) => 
    await api.post(`/issues?bookId=${bookId}&memberId=${memberId}&days=${days}`),
  
  // UPDATED: Points to IssueController
  return: async (issueId: number, payFineNow: boolean) => 
    await api.post("/issues/return", { issueId, returnDate: null, payFineNow }),

  requestBook: async (requestData: any) => 
    await api.post("/book-requests", requestData, {
        params: { studentId: requestData.studentId }
    }),
    
  requestMissingBook: async (requestData: any) => 
      await api.post("/book-requests/missing", requestData, {
          params: { studentId: requestData.studentId }
      }),

  collectFine: async (studentId: number) => await api.post(`/fines/collect/${studentId}`),
};

export const bookRequests = {
  getPending: async () => (await api.get("/book-requests/pending")).data,
  getMyRequests: async (studentId: number) => (await api.get(`/book-requests/my-requests?studentId=${studentId}`)).data, 
  approve: async (requestId: number) => await api.patch(`/book-requests/${requestId}/approve`),
  reject: async (requestId: number) => await api.patch(`/book-requests/${requestId}/reject`),
  cancel: async (requestId: number) => await api.delete(`/book-requests/${requestId}`),
};

export const profiles = {
  // --- FIXED: Point to /users not /members ---
  getById: async (id: number) => (await api.get(`/users/${id}/profile`)).data,
  update: async (id: number, data: any) => await api.put(`/users/${id}`, data),
};

export const members = {
  getAll: async () => (await api.get("/admin/users")).data,
  getPending: async () => (await api.get("/admin/users/pending")).data,
  approve: async (id: number) => await api.post(`/admin/users/${id}/approve`),
  reject: async (id: number) => await api.post(`/admin/users/${id}/reject`),
  deleteUser: async (id: number) => await api.delete(`/admin/users/${id}`),
};

export const adminApi = members;

Object.assign(api, {
  deleteUser: members.deleteUser,
});

export const plans = {
  getAll: async () => (await api.get("/plans")).data,
  add: async (planData: any) => await api.post("/plans", planData),
};

export const membershipRequests = {
  request: async (userId: number, planId: number) => 
    await api.post(`/membership-requests?userId=${userId}&planId=${planId}`),
    
  getPending: async () => (await api.get("/membership-requests/pending")).data,
  
  // --- NEW ENDPOINT ---
  getMyHistory: async (userId: number) => (await api.get(`/membership-requests/my-requests?userId=${userId}`)).data,
  
  approve: async (requestId: number) => await api.post(`/membership-requests/${requestId}/approve`),
  reject: async (requestId: number) => await api.post(`/membership-requests/${requestId}/reject`),
};

export const notifications = {
  getAll: async (userId: number) => (await api.get(`/notifications?userId=${userId}`)).data,
  
  markRead: async (id: number) => await api.patch(`/notifications/${id}/read`),
  
  markAllRead: async (userId: number) => await api.patch(`/notifications/read-all?userId=${userId}`),
  
  delete: async (id: number) => await api.delete(`/notifications/${id}`),
};

export default api;