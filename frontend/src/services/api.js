const API_BASE = "http://localhost:8000/api";

async function request(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, options);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "API request failed");
  }
  return data;
}

export const api = {
  chat: (message, history) =>
    request("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history }),
    }),

  getInbox: (unreadOnly = false, keyword = "") =>
    request(`/emails/inbox?unread_only=${unreadOnly}&keyword=${encodeURIComponent(keyword)}`),

  readEmail: (uid, folder = "INBOX") =>
    request(`/emails/read/${uid}?folder=${encodeURIComponent(folder)}`),

  sendEmail: (formData) =>
    request("/emails/send", { method: "POST", body: formData }),

  replyEmail: (uid, body) => {
    const fd = new FormData();
    fd.append("body", body);
    return request(`/emails/reply/${uid}`, { method: "POST", body: fd });
  },

  getDrafts: () => request("/drafts"),
  saveDraft: (payload) =>
    request("/drafts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  sendDraft: (uid) => request(`/drafts/${uid}/send`, { method: "POST" }),
  deleteDraft: (uid) => request(`/drafts/${uid}`, { method: "DELETE" }),

  getScheduled: () => request("/scheduled"),
  createScheduled: (payload) =>
    request("/scheduled", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  cancelScheduled: (id) => request(`/scheduled/${id}/cancel`, { method: "POST" }),

  validateBulkFile: (file) => {
    const fd = new FormData();
    fd.append("file", file);
    return request("/bulk/validate", { method: "POST", body: fd });
  },
  startBulk: (formData) => request("/bulk/start", { method: "POST", body: formData }),
  getBulkStatus: (jobId) => request(`/bulk/status/${jobId}`),
  getBulkCsvUrl: (jobId) => `${API_BASE}/bulk/report/${jobId}.csv`,
};