import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getArticles } from '../services/api';

export default function HomePage() {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadArticles();
    }, []);

    const loadArticles = async () => {
        try {
            const data = await getArticles();
            setArticles(data);
        } catch (error) {
            console.error("Failed to fetch articles", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div>
            <div className="mb-8 text-center sm:text-left">
                <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                    Latest Scraped Articles
                </h1>
                <p className="mt-3 text-lg text-gray-500">
                    Curated and enhanced content from BeyondChats blogs.
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {articles.map((article) => (
                    <div
                        key={article.id}
                        className="flex flex-col bg-white rounded-lg shadow-lg overflow-hidden transition-transform hover:scale-105"
                    >
                        <div className="p-6 flex-1 flex flex-col">
                            <div className="flex items-center justify-between mb-4">
                                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${article.status === 'enhanced'
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-yellow-100 text-yellow-800'
                                    }`}>
                                    {article.status === 'enhanced' ? 'Enhanced' : 'Original'}
                                </span>
                                <span className="text-sm text-gray-500">{article.published_date}</span>
                            </div>

                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                <Link to={`/article/${article.id}`} className="hover:text-indigo-600 transition-colors">
                                    {article.title}
                                </Link>
                            </h3>

                            <p className="text-sm text-gray-600 mb-4 flex-1">
                                By <span className="font-medium text-gray-800">{article.author || 'Unknown'}</span>
                            </p>

                            <Link
                                to={`/article/${article.id}`}
                                className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 w-full"
                            >
                                Read Article
                            </Link>
                        </div>
                    </div>
                ))}
            </div>

            {articles.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-gray-500 text-lg">No articles found. Check backend status.</p>
                </div>
            )}
        </div>
    );
}
