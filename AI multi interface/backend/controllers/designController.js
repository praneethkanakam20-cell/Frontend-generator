const Design = require("../models/design");
const Project = require("../models/project");
const mongoose = require("mongoose");
// Returns the design only if it belongs to one of this user's projects, otherwise null
async function findOwnedDesign(id , userId){
    const design = await Design.findById(id);
    if (!design){
        return null;
    }
    const project = await Project.findOne({
        _id : design.projectId,
        userId : userId
    });
    if (!project){
        return null;
    }
    return design;
}
async function getDesigns(req , res){
    try {
        const projects = await Project.find({
            userId : req.user.userId
        });
        const projectIds = projects.map((project) => project._id);
        const designs = await Design.find({
            projectId : { $in : projectIds }
        });
        if (!designs){
            return res.status(404).json({
                message : "Designs are not found"
            });
        }
        return res.status(200).json({
            message : "Designs are fetched successfully",
            designs : designs
        });
    } catch (error){
        console.log(error.message);
        return res.status(500).json({
            message: "Error in the database operation"
        });
    }
}
async function getDesignsById(req , res){
    try {
        const id = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(id)){
            return res.status(400).json({
                message : "Invalid id"
            });
        }
        const design = await findOwnedDesign(id , req.user.userId);
        if (!design){
            return res.status(404).json({
                message : "Design is not found"
            });
        }
        return res.status(200).json({
            message : "Design is fetched",
            design : design
        });
    } catch (error) {
        console.log(error.message);
        return res.status(500).json({
            message : "Error in the database operation"
        });
    }
}
async function deleteDesign(req , res){
    try {
        const id = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message : "Invalid id"
            });
        }
        const design = await findOwnedDesign(id , req.user.userId);
        if (!design){
            return res.status(404).json({
                message : "Design is not found"
            });
        }
        await Design.findByIdAndDelete(id);
        return res.status(200).json({
            message : "Design is deleted successfully"
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message : "Error in database operation"
        });   
    }
}
async function updateDesign(req , res){
    try {
        const id = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message : "INvalid id"
            });
        }
        const existingDesign = await findOwnedDesign(id , req.user.userId);
        if (!existingDesign) {
            return res.status(404).json({
                message : "Design not found"
            });
        }
        // Only these fields can be changed; projectId and _id stay as they are
        const design = {};
        for (const field of ["code" , "explanation" , "tag_explanation"]) {
            if (req.body[field] !== undefined) {
                design[field] = req.body[field];
            }
        }
        const updatedDesign = await Design.findByIdAndUpdate(
            id , design ,{ new : true , runValidators : true}
        );
        if (!updatedDesign) {
            return res.status(404).json({
                message : "Design not found"
            });
        }
        return res.status(200).json({
            message : "Design is successfully updated"
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message : "Error in the database operation"
        });
    }
}
module.exports = { getDesigns , getDesignsById , deleteDesign , updateDesign};