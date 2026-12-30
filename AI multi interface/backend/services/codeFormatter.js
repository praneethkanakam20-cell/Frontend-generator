const prettier = require("prettier");

async function formatFrontendCode(code) {
    try {
        if (!code || typeof code !== "object") {
            throw new Error("Invalid frontend code.");
        }

        const [html, css, js] = await Promise.all([
            prettier.format(code.html || "", {
                parser: "html",
                tabWidth: 4,
                useTabs: false,
                htmlWhitespaceSensitivity: "css"
            }),

            prettier.format(code.css || "", {
                parser: "css",
                tabWidth: 4,
                useTabs: false
            }),

            prettier.format(code.js || "", {
                parser: "babel",
                tabWidth: 4,
                useTabs: false,
                semi: true,
                singleQuote: false
            })
        ]);

        console.log("[CodeFormatter] HTML formatted successfully.");
        console.log("[CodeFormatter] CSS formatted successfully.");
        console.log("[CodeFormatter] JavaScript formatted successfully.");

        return {
            html,
            css,
            js
        };

    } catch (error) {
        console.error("[Code Formatter Error]:", error.message);
        throw new Error(`Code formatting failed: ${error.message}`);
    }
}

module.exports = formatFrontendCode;