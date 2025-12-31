const express = require('express');
const router = express.Router();
const articleController = require('../controllers/articleController');

router.get('/articles', articleController.getAllArticles);
router.get('/articles/:id', articleController.getArticleById);
router.post('/articles', articleController.createArticle);
router.put('/articles/:id', articleController.updateArticle);
router.delete('/articles/:id', articleController.deleteArticle);

// Custom endpoint to trigger scraping
router.post('/scrape', articleController.triggerScrape);

module.exports = router;
