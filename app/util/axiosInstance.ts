import axios from 'axios';

// Create a basic axios instance.
// For same-origin requests, the browser will automatically handle sending the
// necessary cookies (like the NextAuth.js session cookie) for authentication.
const axiosInstance = axios.create({
  // You can add default configurations here, like a baseURL if all your API
  // routes share a common prefix, but for now, a plain instance is sufficient.
});

export default axiosInstance;
