const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
const COMMUNITY_URL = `${API_BASE_URL}/api/community`;

export const resolveCommunityUrl = (url) => {
  if (!url || /^(https?:|data:|blob:)/i.test(url)) return url;
  return `${API_BASE_URL}${url.startsWith("/") ? url : `/${url}`}`;
};

const request = async (path, { method = "GET", body } = {}) => {
  const headers = { Accept: "application/json" };

  let requestBody;
  if (body instanceof FormData) {
    // The browser sets the multipart boundary for FormData requests.
    requestBody = body;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    requestBody = JSON.stringify(body);
  }

  const response = await fetch(`${COMMUNITY_URL}${path}`, {
    method,
    headers,
    body: requestBody,
  });

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(result?.message || `Request failed (${response.status})`);
  }
  return result;
};

const toFormData = (values, fileField, file) => {
  const formData = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== null) formData.append(key, value);
  });
  if (file) formData.append(fileField, file);
  return formData;
};

const queryString = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") query.set(key, value);
  });
  const value = query.toString();
  return value ? `?${value}` : "";
};

export const getCategories = () => request("/categories");
export const getFeed = (params) => request(`/posts${queryString(params)}`);
export const getMyPosts = () => request("/posts/mine");
export const getPost = (postId) => request(`/posts/${postId}`);

export const createPost = (values, image) =>
  request("/posts", {
    method: "POST",
    body: toFormData(values, "image", image),
  });

export const updatePost = (postId, values, image) =>
  request(`/posts/${postId}`, {
    method: "PATCH",
    body: toFormData(values, "image", image),
  });

export const deletePost = (postId) =>
  request(`/posts/${postId}`, { method: "DELETE" });
export const getPostComments = (postId) => request(`/posts/${postId}/comments`);

export const addComment = (postId, values, attachment) =>
  request(`/posts/${postId}/comments`, {
    method: "POST",
    body: attachment
      ? toFormData(values, "attachment", attachment)
      : values,
  });

export const deleteComment = (commentId) =>
  request(`/comments/${commentId}`, { method: "DELETE" });

export const toggleReaction = (values) =>
  request("/reactions/toggle", { method: "POST", body: values });
export const getGroups = (params) => request(`/groups${queryString(params)}`);
export const getGroup = (groupId) => request(`/groups/${groupId}`);
export const toggleGroupMembership = (groupId, action) =>
  request(`/groups/${groupId}/membership`, {
    method: "POST",
    body: { action },
  });
