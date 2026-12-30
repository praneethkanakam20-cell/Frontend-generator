const NVIDIA_API_URL =
    "https://integrate.api.nvidia.com/v1/chat/completions";

const MODEL =
    process.env.NVIDIA_QWEN_MODEL || "qwen/qwen4-35b-a3b";

async function qwenClient(messages) {
    try {
        const apiKey = process.env.NVIDIA_QWEN_API_KEY;

        if (!apiKey) {
            throw new Error("NVIDIA_QWEN_API_KEY is missing in .env");
        }

        if (!Array.isArray(messages) || messages.length === 0) {
            throw new Error("Messages must be a non-empty array.");
        }

        console.log("\n========== QWEN CLIENT ==========");
        console.log("[Qwen] Provider: NVIDIA");
        console.log("[Qwen] Model:", MODEL);
        console.log("[Qwen] Sending request...");

        const response = await fetch(NVIDIA_API_URL, {
            method: "POST",

            headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
                Accept: "application/json"
            },

            body: JSON.stringify({
                model: MODEL,
                messages,

                // Increased output token limit
                max_tokens: 8192,

                temperature: 0.3,
                top_p: 1,
                stream: false,

                response_format: {
                    type: "json_object"
                },

                chat_template_kwargs: {
                    enable_thinking: false
                }
            }),

            signal: AbortSignal.timeout(120000)
        });

        const responseText = await response.text();

        let data;

        try {
            data = JSON.parse(responseText);
        } catch {
            throw new Error(
                `Invalid JSON response from NVIDIA. HTTP ${response.status}`
            );
        }

        // Handle API errors
        if (!response.ok) {
            const message =
                data?.error?.message ||
                data?.message ||
                response.statusText;

            throw new Error(
                `NVIDIA Qwen API Error (${response.status}): ${message}`
            );
        }

        const choice = data?.choices?.[0];

        const content = choice?.message?.content;

        const finishReason = choice?.finish_reason;

        // Log response details
        console.log("[Qwen] Response received successfully.");

        console.log("[Qwen] Finish reason:", finishReason);

        console.log(
            "[Qwen] Completion tokens:",
            data?.usage?.completion_tokens
        );

        console.log(
            "[Qwen] Prompt tokens:",
            data?.usage?.prompt_tokens
        );

        console.log(
            "[Qwen] Response length:",
            content?.length
        );

        if (!content || typeof content !== "string") {
            throw new Error("Qwen returned an empty response.");
        }

        // Detect output truncation
        if (finishReason === "length") {
            throw new Error(
                "Qwen response was truncated because the output token limit was reached. Reduce the output size or check the model's supported token limit."
            );
        }

        return content;

    } catch (error) {
        console.error("\n[Qwen Client Error]:", error.message);
        throw error;
    }
}

module.exports = qwenClient;