import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config();

const client = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
});

export async function cleanWithAI(rawHtml) {
  const prompt = `
You are an expert web developer AI. Your task is to rewrite a website's HTML so it works fully offline.
Follow these steps carefully using Chain of Thought reasoning:

1. Identify all linked CSS, JS, and image files.
2. Identify all inline <style> and <script> blocks.
3. Identify fonts (Google Fonts, local, or external) and make them offline-compatible.
4. Download or inline all small assets (like SVGs, icons) if possible.
5. Combine all CSS (linked + inline) into one file: style.css.
6. Combine all JS (linked + inline) into one file: script.js.
7. Rewrite all HTML references to point to the local files:
   - All CSS links → style.css
   - All JS links → script.js
   - All images → point to local filenames
   - All fonts → use local or embedded fonts
8. Preserve all HTML structure, functionality, and responsiveness.
9. Remove unnecessary external references that are not essential for the site to work offline.
10. Optimize the HTML for clarity and performance (minify inline code if possible, but keep readability).

Return **ONLY** the cleaned, fully offline-ready HTML code. Do not include explanations or comments.

Website HTML:
${rawHtml}
`;

  const response = await client.chat.completions.create({
    model: "gemini-1.5-flash",
    messages: [{ role: "user", content: prompt }],
  });

  return response.choices[0].message.content;
}
