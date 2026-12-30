const Groq = require("groq-sdk");

const groqClient = new Groq({
    apiKey: process.env.GROQ_API_KEY,
    timeout: 120000,
    maxRetries: 1
});

module.exports = groqClient;