const axios = require('axios');

const API_URL = process.env.BACKEND_URL || 'http://localhost:3000/api';

exports.getArticles = async () => {
    const res = await axios.get(`${API_URL}/articles`);
    return res.data;
};

exports.updateArticle = async (id, data) => {
    const res = await axios.put(`${API_URL}/articles/${id}`, data);
    return res.data;
};
