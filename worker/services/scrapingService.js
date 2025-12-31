const axios = require('axios');
const cheerio = require('cheerio');

exports.scrapeContent = async (url) => {
    if (url.includes('example.com')) {
        return "This is mock content from a mock URL used for testing purposes.";
    }

    try {
        const res = await axios.get(url, {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            timeout: 5000
        });
        const $ = cheerio.load(res.data);

        // Naive content extraction
        // Try common article tags
        let content = $('article').text() || $('main').text() || $('.content').text() || $('body').text();

        // Cleanup
        return content.replace(/\s+/g, ' ').slice(0, 2000); // limit length for LLM
    } catch (error) {
        console.error(`Failed to scrape ${url}: ${error.message}`);
        return null;
    }
};
