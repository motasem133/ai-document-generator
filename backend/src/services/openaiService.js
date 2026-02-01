const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const generateDocument = async (prompt, documentType = 'general') => {
  try {
    const systemPrompt = `You are a professional document generator. Generate well-structured, professional documents based on user prompts. 
    Format the output as clean HTML with proper headings, paragraphs, lists, and styling. 
    Use semantic HTML5 tags and inline CSS for basic styling. 
    Make the document professional and ready for PDF conversion.`;

    const userPrompt = `Generate a ${documentType} document based on the following request: ${prompt}
    
    Please provide:
    1. A clear, professional title
    2. Well-structured content with proper sections
    3. Clean HTML formatting suitable for PDF conversion
    4. Professional styling with inline CSS`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const generatedContent = completion.choices[0].message.content;
    
    // Extract title and content
    const titleMatch = generatedContent.match(/<h1[^>]*>(.*?)<\/h1>/i);
    const title = titleMatch ? titleMatch[1].replace(/<[^>]*>/g, '') : 'Generated Document';
    
    // Extract text content (without HTML tags for plain text version)
    const textContent = generatedContent.replace(/<[^>]*>/g, '').trim();

    return {
      title,
      content: textContent,
      htmlContent: wrapInFullHTML(generatedContent),
    };
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw new Error('Failed to generate document: ' + error.message);
  }
};

const wrapInFullHTML = (content) => {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated Document</title>
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 0 auto;
      padding: 40px 20px;
      background: #fff;
    }
    h1 {
      color: #2c3e50;
      border-bottom: 3px solid #3498db;
      padding-bottom: 10px;
      margin-bottom: 30px;
    }
    h2 {
      color: #34495e;
      margin-top: 30px;
      margin-bottom: 15px;
    }
    h3 {
      color: #555;
      margin-top: 20px;
      margin-bottom: 10px;
    }
    p {
      margin-bottom: 15px;
      text-align: justify;
    }
    ul, ol {
      margin-bottom: 15px;
      padding-left: 30px;
    }
    li {
      margin-bottom: 8px;
    }
    strong {
      color: #2c3e50;
    }
    .section {
      margin-bottom: 30px;
    }
  </style>
</head>
<body>
  ${content}
</body>
</html>`;
};

module.exports = { generateDocument };

