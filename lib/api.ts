import axios from 'axios';

// Create an axios instance configured to talk to Oathkeeper
const apiClient = axios.create({
    // All requests will now go to Oathkeeper's port
    baseURL:  'http://localhost:8000',

    // This tells axios to send the ory_session cookie with each request
    withCredentials: true,
});

export default apiClient;