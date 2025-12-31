const axios = require('axios');
const cheerio = require('cheerio');

const BASE_URL = 'https://beyondchats.com/blogs/';

// Helper to delay requests lightly to avoid rate limits
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

class ScraperService {
    async getOldestArticles(limit = 5) {
        try {
            console.log('Starting scrape process...');

            // 1. Find last page
            const mainPage = await axios.get(BASE_URL);
            const $ = cheerio.load(mainPage.data);

            let lastPageNum = 1;
            const pageNumbers = $('.page-numbers');
            pageNumbers.each((i, el) => {
                const num = parseInt($(el).text());
                if (!isNaN(num) && num > lastPageNum) {
                    lastPageNum = num;
                }
            });

            console.log(`Detected last page: ${lastPageNum}`);

            let collectedArticles = [];

            // 2. Fetch articles from the last page (Oldest)
            // Strategy: Iterate backwards from last page

            let currentPage = lastPageNum;

            while (collectedArticles.length < limit && currentPage > 0) {
                const pageUrl = currentPage === 1 ? BASE_URL : `${BASE_URL}page/${currentPage}/`;
                console.log(`Fetching page: ${pageUrl}`);

                const pageRes = await axios.get(pageUrl);
                const $page = cheerio.load(pageRes.data);

                // Extract articles from this page
                // On a typical blog, items are ordered Newest -> Oldest within the page.
                // So the Bottom item is the Oldest on that page.
                // Since we are going backwards (Page 15 -> Page 14), we want to take ALL from Page 15.
                // On Page 14, we want the BOTTOM ones (closest in time to Page 15).

                let pageArticles = [];
                $('article.entry-card').each((i, el) => {
                    const titleEl = $(el).find('h2.entry-title a');
                    const title = titleEl.text().trim();
                    const url = titleEl.attr('href');
                    const author = $(el).find('a.ct-meta-element-author span').text().trim();
                    const date = $(el).find('time.ct-meta-element-date').text().trim(); // Display date

                    pageArticles.push({
                        title,
                        original_url: url,
                        author,
                        published_date: date
                    });
                });

                // If we are on the very last page (Page 15), we take all (usually just 1).
                // If we go to Page 14, we append them provided we obey the order.
                // Logic:
                // We want the absolute oldest 5.
                // Absolute oldest is Page 15, Item Bottom.
                // Next is Page 15, Item Top.
                // Next is Page 14, Item Bottom.
                // So we should collect all pageArticles, REVERSE them (Oldest -> Newest on that page), and accumulate.

                // Current pageArticles: [Newer ... Older]
                // Reversed: [Older ... Newer]
                pageArticles.reverse();

                // Now: [Oldest on page ... Newest on page]
                // We want to add these to our collection.
                // Collection: [Oldest Global ...]

                for (const article of pageArticles) {
                    if (collectedArticles.length < limit) {
                        collectedArticles.push(article);
                    }
                }

                currentPage--;
                await delay(1000); // Be polite
            }

            console.log(`Found ${collectedArticles.length} articles metadata. Fetching content...`);

            // 3. Fetch content for each
            const fullArticles = [];
            for (const meta of collectedArticles) {
                console.log(`Fetching content for: ${meta.title}`);
                try {
                    const detailRes = await axios.get(meta.original_url);
                    const $detail = cheerio.load(detailRes.data);

                    // Remove scripts, styles, ads
                    $detail('script').remove();
                    $detail('style').remove();
                    $detail('.google-auto-placed').remove();

                    // Main content usually in .entry-content
                    const content = $detail('.entry-content').text().trim();

                    fullArticles.push({
                        ...meta,
                        content: content || 'Content extraction failed.'
                    });
                } catch (err) {
                    console.error(`Failed to fetch content for ${meta.original_url}`, err.message);
                    fullArticles.push({
                        ...meta,
                        content: 'Failed to access Original URL.'
                    });
                }
                await delay(1000);
            }

            return fullArticles;

        } catch (error) {
            console.error('Scraping failed:', error);
            throw error;
        }
    }
}

module.exports = new ScraperService();
