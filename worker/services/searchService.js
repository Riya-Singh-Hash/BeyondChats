const SerpApi = require('google-search-results-nodejs');
const search = new SerpApi.GoogleSearch(process.env.SERPAPI_KEY);

exports.search = (query) => {
    return new Promise((resolve, reject) => {
        if (!process.env.SERPAPI_KEY) {
            console.warn('WARN: No SERPAPI_KEY provided. Using mock results.');
            return resolve(getMockResults());
        }

        search.json({
            q: query,
            num: 5, // fetch a few to filter
            engine: "google"
        }, (result) => {
            if (result.error) {
                console.error('SerpApi Error:', result.error);
                return resolve([]);
            }

            // Filter: Blog posts or articles, different domain
            const items = result.organic_results || [];
            const valid = items.filter(item => {
                // simple heuristic: exclude beyondchats (if we knew domain), exclude pdfs?
                return !item.link.includes('beyondchats.com');
            });

            resolve(valid);
        });
    });
};

function getMockResults() {
    return [
        {
            title: "Mock Top Article 1",
            link: "https://example.com/blog/mock-article-1",
            snippet: "This is a mock result because no API key was provided."
        },
        {
            title: "Mock Top Article 2",
            link: "https://example.com/blog/mock-article-2",
            snippet: "Another mock result for testing purposes."
        }
    ];
}
