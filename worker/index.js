require('dotenv').config();
const apiService = require('./services/apiService');
const searchService = require('./services/searchService');
const scrapingService = require('./services/scrapingService');
const llmService = require('./services/llmService');

async function main() {
    console.log('=== Starting Automation Worker ===');

    try {
        // 1. Fetch pending articles
        const articles = await apiService.getArticles();
        const pendingArticles = articles.filter(a => a.status === 'scraped');

        console.log(`Found ${pendingArticles.length} pending articles.`);

        for (const article of pendingArticles) {
            console.log(`\nProcessing: "${article.title}" (ID: ${article.id})`);

            try {
                // 2. Google Search
                const searchResults = await searchService.search(article.title);
                if (searchResults.length === 0) {
                    console.log('No suitable search results found. Skipping.');
                    continue;
                }

                // 3. Scrape Top 2 Results
                const referenceContent = [];
                for (const result of searchResults.slice(0, 2)) {
                    console.log(`Scraping reference: ${result.link}`);
                    const content = await scrapingService.scrapeContent(result.link);
                    if (content) {
                        referenceContent.push({
                            url: result.link,
                            title: result.title,
                            content: content
                        });
                    }
                }

                if (referenceContent.length === 0) {
                    console.log('Failed to scrape any references. Skipping.');
                    continue; // Or proceed with just LLM improvement? Requirements say "Fetch top 2... Scrape... Call LLM"
                }

                // 4. Call LLM to Rewrite
                console.log('Sending to LLM for enhancement...');
                const enhancedContent = await llmService.enhanceArticle(article.content, referenceContent);

                // 5. Update Backend
                console.log('Updating backend...');
                const references = referenceContent.map(r => r.url);
                await apiService.updateArticle(article.id, {
                    enhanced_content: enhancedContent,
                    status: 'enhanced',
                    references: references
                });

                console.log(`Successfully updated article ${article.id}.`);

            } catch (err) {
                console.error(`Error processing article ${article.id}:`, err.message);
            }
        }

    } catch (error) {
        console.error('Fatal Error:', error);
    }

    console.log('\n=== Worker Finished ===');
}

main();
