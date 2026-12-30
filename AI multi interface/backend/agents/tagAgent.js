const qwenClient = require("../services/qwenClient");

const MODEL =
    process.env.NVIDIA_QWEN_MODEL || "qwen/qwen4-35b-a3b";

// Extract and parse JSON from Qwen response
function parseQwenJSON(response) {
    if (typeof response !== "string" || !response.trim()) {
        throw new Error("Qwen returned an empty response.");
    }

    let cleaned = response
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();

    // First attempt: direct JSON parsing
    try {
        return JSON.parse(cleaned);
    } catch (error) {
        // Second attempt: extract JSON object
        const start = cleaned.indexOf("{");
        const end = cleaned.lastIndexOf("}");

        if (start === -1 || end === -1 || end < start) {
            throw new Error("No valid JSON object found in Qwen response.");
        }

        const extracted = cleaned.substring(start, end + 1);

        return JSON.parse(extracted);
    }
}

async function tagAgent(code) {
    try {
        console.log("\n========== TAG AGENT ==========");
        console.log("Provider: NVIDIA Qwen");
        console.log("Model:", MODEL);

        if (!code || typeof code !== "object") {
            throw new Error("Frontend code is required.");
        }

        if (!code.html && !code.css && !code.js) {
            throw new Error(
                "At least one of HTML, CSS or JavaScript is required."
            );
        }

        const systemPrompt = `
You are an expert frontend development instructor.

Analyze HTML, CSS and JavaScript code and explain important
concepts to beginners.

Return ONLY valid JSON in this exact structure:

{
    "html": [
        {
            "tag": "HTML concept name",
            "explanation": "Simple and detailed explanation"
        }
    ],
    "css": [
        {
            "tag": "CSS concept name",
            "explanation": "Simple and detailed explanation"
        }
    ],
    "javascript": [
        {
            "tag": "JavaScript concept name",
            "explanation": "Simple and detailed explanation"
        }
    ]
}

Rules:

1. Identify only concepts present in the code.
2. Explain what each concept does and why it is used.
3. Include important HTML tags and attributes.
4. Include CSS properties, selectors and layout concepts.
5. Include JavaScript functions, events, variables and logic.
6. Do not invent concepts.
7. Do not return source code.
8. Return empty arrays for sections without concepts.
9. Avoid duplicate concepts.
10. Return valid JSON only.
11. Do not use Markdown code fences.
12. Properly escape special characters inside JSON strings.
13. Ensure every opening bracket has a matching closing bracket.
14. Do not include text outside the JSON object.
`;

        const userPrompt = `
Analyze the following frontend code.

HTML CODE:
${code.html || "Not provided"}

CSS CODE:
${code.css || "Not provided"}

JAVASCRIPT CODE:
${code.js || "Not provided"}

Generate separate explanations for HTML, CSS and JavaScript.
`;

        const messages = [
            {
                role: "system",
                content: systemPrompt
            },
            {
                role: "user",
                content: userPrompt
            }
        ];

        console.log("[TagAgent] Sending code to Qwen...");

        const result = await qwenClient(messages);

        console.log("[TagAgent] Qwen response received.");

        let parsedResult;

        try {
            parsedResult = parseQwenJSON(result);
        } catch (error) {
            console.error("[TagAgent] JSON Parsing Error:", error.message);
            console.error("[TagAgent] Raw response:", result);

            throw new Error(
                "Qwen returned an invalid JSON response."
            );
        }

        const requiredSections = [
            "html",
            "css",
            "javascript"
        ];

        for (const section of requiredSections) {
            if (!Array.isArray(parsedResult[section])) {
                throw new Error(
                    `Invalid or missing ${section} explanations from Qwen.`
                );
            }
        }

        // Convert all concepts into the frontend's expected format
        const tags = [];

        for (const section of requiredSections) {
            for (const item of parsedResult[section]) {
                if (!item || typeof item !== "object") {
                    continue;
                }

                const name = item.tag || item.name;
                const explanation = item.explanation;

                if (
                    typeof name !== "string" ||
                    typeof explanation !== "string" ||
                    !name.trim() ||
                    !explanation.trim()
                ) {
                    continue;
                }

                tags.push({
                    name: name.trim(),
                    explanation: explanation.trim()
                });
            }
        }

        console.log(
            `[TagAgent] Generated ${tags.length} concepts successfully.`
        );

        return {
            tags: tags
        };

    } catch (error) {
        console.error("[TagAgent Error]:", error.message);

        throw new Error(
            `Tag explanation failed: ${error.message}`
        );
    }
}

module.exports = tagAgent;