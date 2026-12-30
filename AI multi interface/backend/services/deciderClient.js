
const DECIDER_API_URL =
    "https://integrate.api.nvidia.com/v1/decisions";

const MODEL =
    process.env.NVIDIA_DECIDER_MODEL ||
    "perplexity-ai/pplx-decider-v1.3";

async function deciderClient(state, questions) {
    try {
        const apiKey = process.env.NVIDIA_DECIDER_API_KEY;

        // 1. Validate API key.
        if (!apiKey) {
            throw new Error(
                "NVIDIA_DECIDER_API_KEY is missing in .env"
            );
        }

        // 2. State must be a non-empty string.
        if (typeof state !== "string" || !state.trim()) {
            throw new Error(
                "State must be a non-empty string."
            );
        }

        // 3. Questions must be a non-empty object.
        if (
            !questions ||
            typeof questions !== "object" ||
            Array.isArray(questions) ||
            Object.keys(questions).length === 0
        ) {
            throw new Error(
                "Questions must be a non-empty object."
            );
        }

        console.log("\n========== DECIDER CLIENT ==========");
        console.log("[Decider] Provider: NVIDIA Perplexity");
        console.log("[Decider] Model:", MODEL);
        console.log("[Decider] State length:", state.length);
        console.log(
            "[Decider] Number of questions:",
            Object.keys(questions).length
        );
        console.log("[Decider] Sending request...");

        // 4. Send request to NVIDIA.
        const response = await fetch(DECIDER_API_URL, {
            method: "POST",

            headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
                Accept: "application/json"
            },

            body: JSON.stringify({
                model: MODEL,
                state,
                questions
            }),

            signal: AbortSignal.timeout(120000)
        });

        // 5. Read response.
        const responseText = await response.text();

        let data;

        try {
            data = JSON.parse(responseText);
        } catch {
            throw new Error(
                `Invalid JSON response from NVIDIA. HTTP ${response.status}`
            );
        }

        // 6. Handle API errors.
        if (!response.ok) {
            const errorMessage =
                data?.error?.message ||
                data?.message ||
                response.statusText;

            throw new Error(
                `NVIDIA API Error (${response.status}): ${errorMessage}`
            );
        }

        // 7. Validate decision response.
        if (!data.answers || typeof data.answers !== "object") {
            throw new Error(
                "NVIDIA response does not contain an answers object."
            );
        }

        console.log("[Decider] Response received successfully.");

        console.log(
            "[Decider] Answer keys:",
            Object.keys(data.answers)
        );

        return data;

    } catch (error) {
        console.error(
            "[Decider] Client Error:",
            error.message
        );

        throw error;
    }
}

// Direct function export.
module.exports = deciderClient;