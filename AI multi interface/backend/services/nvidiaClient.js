const OpenAI = require("openai");

const apiKey = process.env.NVIDIA_CODE_API_KEY;

if (!apiKey) {
    throw new Error(
        "NVIDIA_CODE_API_KEY is missing in your .env file."
    );
}

const nvidiaClient = new OpenAI({
    apiKey,
    baseURL: "https://integrate.api.nvidia.com/v1",
    timeout: 600000,
    maxRetries: 0
});

module.exports = nvidiaClient;