const generateFlow = require("../orchestrator/generateFlow");
const analyzeDesign = require("../orchestrator/analyzeDesign");
const formatFrontendCode = require("../services/codeFormatter");

const Design = require("../models/design");
const Project = require("../models/project");
const mongoose = require("mongoose");

// Generate three designs
async function validation(req, res) {
    try {
        const { projectId, prompt, code } = req.body;

        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            return res.status(400).json({
                message: "Invalid project id"
            });
        }

        const project = await Project.findOne({
            _id: projectId,
            userId: req.user.userId
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        // Generate and format all three designs
        const result = await generateFlow(prompt, code);

        return res.status(200).json({
            message: "Three designs are generated",
            projectId,
            designs: result.designs
        });

    } catch (error) {
        console.error("[Generate Controller Error]:", error);

        return res.status(500).json({
            message: "Error in backend or in the generation"
        });
    }
}


// Select and save a design
async function selectedDesign(req, res) {
    try {
        const { projectId, code } = req.body;

        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            return res.status(400).json({
                message: "Invalid project id"
            });
        }

        const project = await Project.findOne({
            _id: projectId,
            userId: req.user.userId
        });

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (!code || typeof code !== "object") {
            return res.status(400).json({
                message: "Frontend code is required."
            });
        }

        // Step 1: Format selected design
        const formattedCode = await formatFrontendCode(code);

        console.log("[Controller] Selected design formatted.");

        // Step 2: Analyze formatted code
        const result = await analyzeDesign(formattedCode);

        console.log("[Controller] Design analysis completed.");

        // Step 3: Save formatted code and explanations
        const savedDesign = await Design.create({
            projectId,
            code: formattedCode,
            explanation: result.explanation,
            tag_explanation: result.tag_explanation
        });

        console.log("[Controller] Design saved:", savedDesign._id);

        // Step 4: Update project
        await Project.findByIdAndUpdate(projectId, {
            selectedDesign: savedDesign._id
        });

        console.log(
            "[Controller] Project updated with selected design:",
            savedDesign._id
        );

        return res.status(200).json({
            message: "Generated design successfully",
            data: savedDesign
        });

    } catch (error) {
        console.error("[Selected Design Error]:", error);

        return res.status(500).json({
            message: error.message || "Error in backend or in the generation"
        });
    }
}

module.exports = {
    validation,
    selectedDesign
};