import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getArticle } from '../services/api';

export default function DetailPage() {
    const { id } = useParams();
    const [article, setArticle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('enhanced'); // 'original' or 'enhanced'

    useEffect(() => {
        loadArticle();
    }, [id]);

    const loadArticle = async () => {
        try {
            const data = await getArticle(id);
            setArticle(data);
            // Default to enhanced if available
            if (data.status === 'enhanced') {
                setActiveTab('enhanced');
            } else {
                setActiveTab('original');
            }
        } catch (error) {
            console.error("Failed to fetch article", error);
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

    if (!article) {
        return (
            <div className="text-center py-12 text-gray-500">
                Article not found. <Link to="/" className="text-indigo-600 hover:underline">Go Home</Link>
            </div>
        );
    }

    const hasEnhanced = article.status === 'enhanced' && article.enhanced_content;

    return (
        <div className="max-w-4xl mx-auto">
            <Link to="/" className="inline-flex items-center text-indigo-600 hover:text-indigo-800 mb-6 font-medium">
                &larr; Back to Articles
            </Link>

            <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
                <div className="p-8 border-b border-gray-100 bg-gray-50">
                    <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4 leading-tight">
                        {article.title}
                    </h1>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                        <span className="bg-white px-3 py-1 rounded-full border border-gray-200 shadow-sm font-medium">
                            👤 {article.author || 'Unknown'}
                        </span>
                        <span className="bg-white px-3 py-1 rounded-full border border-gray-200 shadow-sm font-medium">
                            📅 {article.published_date}
                        </span>
                        <a
                            href={article.original_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-auto text-indigo-600 hover:text-indigo-800 font-medium flex items-center hover:underline"
                        >
                            View Source 🔗
                        </a>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-200 bg-white sticky top-16 z-10">
                    <button
                        onClick={() => setActiveTab('original')}
                        className={`flex-1 py-4 text-center font-medium text-sm transition-colors focus:outline-none ${activeTab === 'original'
                                ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50'
                                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                            }`}
                    >
                        Original Content
                    </button>
                    <button
                        onClick={() => setActiveTab('enhanced')}
                        disabled={!hasEnhanced}
                        className={`flex-1 py-4 text-center font-medium text-sm transition-colors focus:outline-none ${activeTab === 'enhanced'
                                ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50'
                                : hasEnhanced
                                    ? 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                    : 'text-gray-300 cursor-not-allowed'
                            }`}
                    >
                        Enhanced Version {hasEnhanced ? '✨' : '(Pending)'}
                    </button>
                </div>

                {/* Content */}
                <div className="p-8 md:p-10 min-h-[400px]">
                    {activeTab === 'original' && (
                        <div className="prose prose-lg max-w-none text-gray-700">
                            <div className="whitespace-pre-wrap leading-relaxed">
                                {article.content}
                            </div>
                        </div>
                    )}

                    {activeTab === 'enhanced' && hasEnhanced && (
                        <div className="prose prose-lg max-w-none text-gray-800 animate-fadeIn">
                            <div className="whitespace-pre-wrap leading-relaxed">
                                {article.enhanced_content}
                            </div>

                            {article.references && (
                                <div className="mt-12 pt-8 border-t border-gray-200">
                                    <h4 className="text-lg font-bold text-gray-900 mb-4">References & Sources</h4>
                                    <ul className="space-y-2">
                                        {Array.isArray(article.references) ? article.references.map((refUrl, idx) => (
                                            <li key={idx}>
                                                <a href={refUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline break-all">
                                                    {refUrl}
                                                </a>
                                            </li>
                                        )) : (
                                            <li>No references parsed.</li>
                                        )}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'enhanced' && !hasEnhanced && (
                        <div className="text-center py-20">
                            <p className="text-gray-500 text-lg">
                                This article has not been enhanced yet. <br />
                                Run the backend worker script to generate the enhanced version.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
