// Vercel Serverless Function for Learning Plan Generation
const https = require('https');
const http = require('http');

// Simple URL content fetcher (without external dependencies for now)
function fetchArticleContent(url) {
    return new Promise((resolve, reject) => {
        const client = url.startsWith('https:') ? https : http;
        
        const request = client.get(url, (response) => {
            let data = '';
            
            // Handle redirects
            if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
                return fetchArticleContent(response.headers.location)
                    .then(resolve)
                    .catch(reject);
            }
            
            if (response.statusCode !== 200) {
                reject(new Error(`HTTP ${response.statusCode}: ${response.statusMessage}`));
                return;
            }
            
            response.on('data', (chunk) => {
                data += chunk;
            });
            
            response.on('end', () => {
                // Basic HTML content extraction (replace with Cheerio in production)
                const textContent = extractTextFromHTML(data);
                resolve(textContent);
            });
        });
        
        request.on('error', (error) => {
            reject(error);
        });
        
        request.setTimeout(10000, () => {
            request.destroy();
            reject(new Error('Request timeout'));
        });
    });
}

// Basic HTML text extraction (replace with proper library)
function extractTextFromHTML(html) {
    return html
        .replace(/<script[^>]*>.*?<\/script>/gis, '')
        .replace(/<style[^>]*>.*?<\/style>/gis, '')
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .substring(0, 4000); // Limit content length
}

// OpenAI API integration
async function generateWithOpenAI(content) {
    const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
    
    if (!OPENAI_API_KEY) {
        throw new Error('OpenAI API key not configured');
    }
    
    const prompt = `
Based on the following article content, create a comprehensive learning plan with:

1. Learning Overview (title and brief description)
2. 3-5 Learning Objectives
3. 4-6 Key vocabulary terms with definitions
4. 3-5 quiz questions with multiple choice answers

Article content:
${content}

Please format your response as valid JSON with this structure:
{
    "title": "Article Title",
    "overview": "Brief description of what learners will gain",
    "objectives": ["objective 1", "objective 2", ...],
    "vocabulary": [
        {"term": "Term", "definition": "Definition"},
        ...
    ],
    "quiz": [
        {
            "question": "Question text",
            "options": ["A", "B", "C", "D"],
            "correct": 1
        },
        ...
    ]
}
`;

    const requestBody = JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
            {
                role: "system",
                content: "You are an expert educational content creator. Generate comprehensive learning plans from article content. Always respond with valid JSON only."
            },
            {
                role: "user",
                content: prompt
            }
        ],
        max_tokens: 2000,
        temperature: 0.7
    });

    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'api.openai.com',
            port: 443,
            path: '/v1/chat/completions',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${OPENAI_API_KEY}`,
                'Content-Length': Buffer.byteLength(requestBody)
            }
        };

        const request = https.request(options, (response) => {
            let data = '';
            
            response.on('data', (chunk) => {
                data += chunk;
            });
            
            response.on('end', () => {
                try {
                    const result = JSON.parse(data);
                    
                    if (result.error) {
                        reject(new Error(`OpenAI API error: ${result.error.message}`));
                        return;
                    }
                    
                    const content = result.choices?.[0]?.message?.content;
                    if (!content) {
                        reject(new Error('No content received from OpenAI'));
                        return;
                    }
                    
                    // Parse the JSON response from OpenAI
                    const learningPlan = JSON.parse(content);
                    resolve(learningPlan);
                } catch (error) {
                    reject(new Error(`Failed to parse OpenAI response: ${error.message}`));
                }
            });
        });
        
        request.on('error', (error) => {
            reject(new Error(`OpenAI request failed: ${error.message}`));
        });
        
        request.write(requestBody);
        request.end();
    });
}

// Main serverless function handler
module.exports = async (req, res) => {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }
    
    // Only allow POST requests
    if (req.method !== 'POST') {
        res.status(405).json({ error: 'Method not allowed' });
        return;
    }
    
    try {
        const { url } = req.body;
        
        // Validate input
        if (!url) {
            res.status(400).json({ error: 'URL is required' });
            return;
        }
        
        // Validate URL format
        let parsedUrl;
        try {
            parsedUrl = new URL(url);
            if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
                throw new Error('Invalid protocol');
            }
        } catch (error) {
            res.status(400).json({ error: 'Invalid URL format' });
            return;
        }
        
        console.log(`Processing URL: ${url}`);
        
        // Fetch article content
        const articleContent = await fetchArticleContent(url);
        
        if (!articleContent || articleContent.length < 100) {
            res.status(400).json({ error: 'Could not extract sufficient content from URL' });
            return;
        }
        
        console.log(`Extracted ${articleContent.length} characters of content`);
        
        // Generate learning plan with AI
        const learningPlan = await generateWithOpenAI(articleContent);
        
        // Validate the generated plan
        if (!learningPlan.title || !learningPlan.objectives || !learningPlan.vocabulary || !learningPlan.quiz) {
            throw new Error('Generated learning plan is incomplete');
        }
        
        console.log('Successfully generated learning plan');
        
        // Return the learning plan
        res.status(200).json({
            success: true,
            plan: learningPlan,
            metadata: {
                url: url,
                contentLength: articleContent.length,
                generatedAt: new Date().toISOString()
            }
        });
        
    } catch (error) {
        console.error('Error generating learning plan:', error);
        
        // Determine appropriate error response
        let statusCode = 500;
        let errorMessage = 'Internal server error';
        
        if (error.message.includes('timeout') || error.message.includes('ENOTFOUND')) {
            statusCode = 400;
            errorMessage = 'Could not access the provided URL';
        } else if (error.message.includes('OpenAI')) {
            statusCode = 503;
            errorMessage = 'AI service temporarily unavailable';
        } else if (error.message.includes('parse')) {
            statusCode = 500;
            errorMessage = 'Error processing content';
        }
        
        res.status(statusCode).json({
            error: errorMessage,
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};