const groqClient = require("../services/groqClient");

const MODEL =
    process.env.GROQ_MODEL || "openai/gpt-oss-120b";

// Safely parse JSON returned by Groq
function parseGroqJSON(response) {
    if (typeof response !== "string" || !response.trim()) {
        throw new Error("Groq returned an empty response.");
    }

    const cleaned = response
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

    try {
        return JSON.parse(cleaned);
    } catch {
        const start = cleaned.indexOf("{");
        const end = cleaned.lastIndexOf("}");

        if (start === -1 || end === -1 || end < start) {
            throw new Error("Groq returned incomplete JSON.");
        }

        try {
            return JSON.parse(cleaned.substring(start, end + 1));
        } catch {
            throw new Error("Groq returned invalid or incomplete JSON.");
        }
    }
}

async function explanationAgent(code) {
    try {
        console.log("\n========== EXPLANATION AGENT ==========");
        console.log("Provider: Groq");
        console.log("Model:", MODEL);

        // Validate frontend code
        if (!code || typeof code !== "object") {
            throw new Error("Frontend code is required.");
        }

        if (!code.html && !code.css && !code.js) {
            throw new Error("Frontend code is empty.");
        }

        const prompt = `
You are an expert frontend developer and beginner-friendly teacher.

Analyze the provided frontend code.

Return explanations for these four sections:

1. overallExplanation:
   Explain the website's purpose and main features.

2. htmlExplanation:
   Explain the HTML structure and important elements.

3. cssExplanation:
   Explain the styling, layout, colors and responsive design.

4. jsExplanation:
   Explain the JavaScript functionality, events and logic.

IMPORTANT RULES:

- Use simple beginner-friendly English.
- Explain only functionality present in the given code.
- Do not invent features.
- Do not return source code.
- Avoid unnecessary repetition.
- Keep each explanation around 60-100 words.
- Return ONLY valid JSON.
- Do not use Markdown code fences.
- All four fields must contain non-empty strings.
- Do not omit any field.
- Keep the response concise.

Required JSON structure:

{
    "overallExplanation": "Explanation here",
    "htmlExplanation": "Explanation here",
    "cssExplanation": "Explanation here",
    "jsExplanation": "Explanation here"
}

FRONTEND HTML:
${code.html || "Not provided"}

FRONTEND CSS:
${code.css || "Not provided"}

FRONTEND JAVASCRIPT:
${code.js || "Not provided"}
`;

        console.log("[ExplanationAgent] Sending code to Groq...");

        // Groq API request
        const response =
            await groqClient.chat.completions.create({
                model: MODEL,

                messages: [
                    {
                        role: "system",
                        content:
                            "You are an expert frontend developer. Return only valid JSON without Markdown code fences. Always include all four required fields."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],

                temperature: 0.3,

                // Increased output token limit
                max_completion_tokens: 6000,

                // Reduce reasoning token consumption
                reasoning_effort: "low",
                include_reasoning: false,

                stream: false
            });

        const choice = response.choices?.[0];
        const content = choice?.message?.content;

        console.log(
            "[ExplanationAgent] Finish reason:",
            choice?.finish_reason
        );

        console.log(
            "[ExplanationAgent] Completion tokens:",
            response.usage?.completion_tokens
        );

        console.log(
            "[ExplanationAgent] Content available:",
            Boolean(content)
        );

        // Check whether response was truncated
        if (choice?.finish_reason === "length") {
            throw new Error(
                "Groq response was truncated. Output token limit reached."
            );
        }

        if (!content || typeof content !== "string") {
            throw new Error("Groq returned an empty explanation.");
        }

        // Parse JSON
        const result = parseGroqJSON(content);

        // Validate required fields
        const requiredFields = [
            "overallExplanation",
            "htmlExplanation",
            "cssExplanation",
            "jsExplanation"
        ];

        for (const field of requiredFields) {
            if (
                typeof result[field] !== "string" ||
                !result[field].trim()
            ) {
                throw new Error(
                    `Missing or invalid explanation field: ${field}`
                );
            }
        }

        console.log(
            "[ExplanationAgent] All explanations generated successfully."
        );

        return {
            overallExplanation: result.overallExplanation.trim(),
            htmlExplanation: result.htmlExplanation.trim(),
            cssExplanation: result.cssExplanation.trim(),
            jsExplanation: result.jsExplanation.trim()
        };

    } catch (error) {
        console.error(
            "[Explanation Agent Error]:",
            error.response?.data || error.message
        );

        throw new Error(
            `Explanation generation failed: ${error.message}`
        );
    }
}

module.exports = explanationAgent;