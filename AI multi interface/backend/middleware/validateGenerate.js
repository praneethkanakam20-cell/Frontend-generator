function hasCode(code){
    return ["html", "css", "js"].some(key =>
        typeof code[key] === "string" && code[key].trim() !== ""
    );
}
function validateGenerate(req , res , next){
    let prompt = req.body.prompt;
    let code = req.body.code;
    const projectId = req.body.projectId;
    if (!projectId) {
        return res.status(400).json({
            message: "Project ID is required"
        });
    }
    if (prompt !== undefined && prompt !== null && typeof prompt !== "string") {
        return res.status(400).json({
            message : "Prompt is invalid"
        });
    }
    if (code !== undefined && code !== null && (typeof code !== "object" || Array.isArray(code))) {
        return res.status(400).json({
            message : "Code must be an object"
        });
    }
    if (code && ["html", "css", "js"].some(key => code[key] !== undefined && code[key] !== null && typeof code[key] !== "string")) {
        return res.status(400).json({
            message : "Code must be text"
        });
    }
    // Code mode sends an empty prompt and Prompt mode sends empty code,
    // so an empty prompt or empty code counts as not given.
    if (typeof prompt === "string" && prompt.trim() === "") {
        prompt = undefined;
    }
    if (code && !hasCode(code)) {
        code = undefined;
    }
    if (!prompt && !code){
        return res.status(400).json({
            message : "Prompt or code is required"
        });
    }
    req.body.prompt = prompt;
    req.body.code = code;
    next();
}
module.exports = validateGenerate;
