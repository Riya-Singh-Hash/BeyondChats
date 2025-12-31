const Article = require('../models/Article');
const scraperService = require('../services/scraperService');

// Get all articles
exports.getAllArticles = async (req, res) => {
    try {
        const articles = await Article.findAll({ order: [['id', 'DESC']] });
        res.json(articles);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get single article
exports.getArticleById = async (req, res) => {
    try {
        const article = await Article.findByPk(req.params.id);
        if (!article) return res.status(404).json({ error: 'Article not found' });
        res.json(article);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Create article
exports.createArticle = async (req, res) => {
    try {
        const article = await Article.create(req.body);
        res.status(201).json(article);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Update article
exports.updateArticle = async (req, res) => {
    try {
        const article = await Article.findByPk(req.params.id);
        if (!article) return res.status(404).json({ error: 'Article not found' });

        await article.update(req.body);
        res.json(article);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Delete article
exports.deleteArticle = async (req, res) => {
    try {
        const article = await Article.findByPk(req.params.id);
        if (!article) return res.status(404).json({ error: 'Article not found' });

        await article.destroy();
        res.json({ message: 'Article deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Trigger Scrape
exports.triggerScrape = async (req, res) => {
    try {
        const articles = await scraperService.getOldestArticles(5);
        const savedArticles = [];

        for (const art of articles) {
            // Check if exists
            const exists = await Article.findOne({ where: { original_url: art.original_url } });
            if (!exists) {
                const saved = await Article.create(art);
                savedArticles.push(saved);
            }
        }

        res.json({ message: 'Scraping and insertion complete', count: savedArticles.length, articles: savedArticles });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
