// Settings the backend can't run without. All of them go in backend/.env
// (copy backend/.env.example to backend/.env and fill in your own values).
const REQUIRED_SETTINGS = [
    "MONGO_URI",            // MongoDB connection string
    "JWT_SECRET",           // used to sign log-in tokens
    "GEMINI_API_KEY",       // code agent
    "NVIDIA_KIMI_API_KEY",  // explanation agent
    "NVIDIA_QWEN_API_KEY"   // tag agent
];
function checkEnv(){
    const missing = REQUIRED_SETTINGS.filter((name) =>
        !process.env[name] || !process.env[name].trim()
    );
    if (missing.length === 0){
        return;
    }
    console.error("\nThe server can't start because these settings are missing:");
    for (const name of missing){
        console.error(`  - ${name}`);
    }
    console.error("Add them to backend/.env. backend/.env.example lists every setting.\n");
    process.exit(1);
}
module.exports = checkEnv;
