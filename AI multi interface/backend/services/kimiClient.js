const OpenAI = require("openai");

const kimiClient = new OpenAI({
    apiKey: process.env.NVIDIA_KIMI_API_KEY,

    baseURL: "https://integrate.api.nvidia.com/v1",

    // Allow more time for large frontend code analysis
    timeout: 240000,

    maxRetries: 1
});

module.exports = kimiClient;