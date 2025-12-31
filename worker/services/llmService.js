const OpenAI = require('openai');

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'dummy',
});

exports.enhanceArticle = async (originalContent, references) => {
    if (!process.env.OPENAI_API_KEY) {
        console.warn('WARN: No OPENAI_API_KEY. returning mock enhancement.');
        return `[MOCK ENHANCED ARTICLE]\n\n${originalContent.slice(0, 200)}...\n\n(This content simulates an LLM rewrite. Add a valid API Key to see real results.)\n\n### References:\n${references.map(r => '- ' + r.url).join('\n')}`;
    }

    try {
        const prompt = `
        You are an expert blog editor. 
        Rewrite the following article to match the style and depth of the provided reference articles.
        
        Original Article:
        ${originalContent.slice(0, 3000)}
        
        Reference 1:
        ${references[0]?.content || ''}
        
        Reference 2:
        ${references[1]?.content || ''}
        
        Instructions:
        - Keep the topic same.
        - Improve formatting, structure, and depth.
        - Do NOT copy content directly (avoid plagiarism).
        - Append a "References" section at the bottom with the URLs: ${references.map(r => r.url).join(', ')}.
        `;

        const completion = await openai.chat.completions.create({
            messages: [{ role: "user", content: prompt }],
            model: "gpt-3.5-turbo",
        });

        return completion.choices[0].message.content;
    } catch (error) {
        console.error('LLM Error:', error.message);
        return originalContent + "\n\n(LLM Enhancement Failed)";
    }
};
