const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Article = sequelize.define('Article', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    author: {
        type: DataTypes.STRING,
        allowNull: true
    },
    published_date: {
        type: DataTypes.STRING, // Storing as string for simplicity, or Date
        allowNull: true
    },
    original_url: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    source: {
        type: DataTypes.STRING,
        defaultValue: 'BeyondChats'
    },
    status: {
        type: DataTypes.ENUM('scraped', 'enhanced'),
        defaultValue: 'scraped'
    },
    enhanced_content: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    references: {
        type: DataTypes.JSON, // Store array of URLs
        allowNull: true
    }
});

module.exports = Article;
