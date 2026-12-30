const codeAgent = require("../agents/codeAgent");
const formatFrontendCode = require("../services/codeFormatter");

async function generateFlow(prompt, code) {
    try {
        console.log("\n========== GENERATE FLOW ==========");

        // Step 1: Generate designs
        const result = await codeAgent(prompt, code);

        // Step 2: Normalize the response
        let designs;

        if (Array.isArray(result)) {
            designs = result;
        } else if (Array.isArray(result?.designs)) {
            designs = result.designs;
        } else if (result?.design) {
            designs = [result.design];
        } else if (
            result &&
            typeof result === "object" &&
            (result.html || result.css || result.js ||
                result.code?.html || result.code?.css || result.code?.js)
        ) {
            designs = [result];
        } else {
            throw new Error("Unable to identify generated designs.");
        }

        console.log(`[GenerateFlow] Received ${designs.length} designs.`);

        // Step 3: Format HTML, CSS and JavaScript of every design
        const formattedDesigns = await Promise.all(
            designs.map(async (design, index) => {
                console.log(
                    `[GenerateFlow] Formatting design ${index + 1}...`
                );

                const sourceCode = design.code || design;

                const formattedCode = await formatFrontendCode({
                    html: sourceCode.html || "",
                    css: sourceCode.css || "",
                    js: sourceCode.js || ""
                });

                // Preserve the original design structure
                if (design.code) {
                    return {
                        ...design,
                        code: formattedCode
                    };
                }

                return {
                    ...design,
                    ...formattedCode
                };
            })
        );

        console.log(
            `[GenerateFlow] Successfully formatted ${formattedDesigns.length} designs.`
        );

        // Always return a consistent response shape
        return {
            designs: formattedDesigns
        };

    } catch (error) {
        console.error("[GenerateFlow Error]:", error.message);
        throw error;
    }
}

module.exports = generateFlow;