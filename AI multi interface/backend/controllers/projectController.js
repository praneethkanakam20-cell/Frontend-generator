const Project = require("../models/project");
const Design = require("../models/design");
const mongoose = require("mongoose");
async function createProject(req, res) {
    try {
        const userId = req.user.userId;
        const name = req.body.name;
        const prompt = req.body.prompt;
        const code = req.body.code;
        const project = await Project.create({
            userId: userId,
            name: name,
            prompt: prompt,
            code: code
        });
        return res.status(201).json({
            message: "Project created successfully",
            project: project
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Project name is required"
            });
        }
        console.log(error);
        return res.status(500).json({
            message: "Error creating project"
        });
    }
}
async function getProjects(req, res) {
    try {
        const userId = req.user.userId;
        const projects = await Project.find({
            userId: userId
        }).populate("selectedDesign");
        return res.status(200).json({
            message: "Projects fetched successfully",
            projects: projects
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Error fetching projects"
        });
    }
}
async function getProjectById(req, res) {
    try {
        const id = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid project id"
            });
        }
        const project = await Project
            .findOne({
                _id: id,
                userId: req.user.userId
            })
            .populate("selectedDesign");
        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }
        return res.status(200).json({
            message: "Project fetched successfully",
            project: project
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Error fetching project"
        });
    }
}
async function deleteProject(req , res) {
    try {
        const projectId = req.params.id;
        const userId = req.user.userId;
        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            return res.status(400).json({
                message : "Invalid project id"
            });
        }
        const project = await Project.findOne({
            _id : projectId,
            userId : userId
        });
        if (!project) {
            return res.status(404).json({
                message : "Project not found"
            });
        }
        // Delete every design saved for this project, not only the selected one
        await Design.deleteMany({
            projectId : project._id
        });
        await Project.findByIdAndDelete(project._id);
        return res.status(200).json({
            message : "Project was deleted"
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message : "Error in deleting project"
        });
    }
}
module.exports = { createProject , getProjectById , getProjects , deleteProject};