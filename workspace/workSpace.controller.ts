import type { WorksSpaceWithRelations } from "./workspace.reposetory.js";
import express from "express";
import AsyncHandler from "../utils/AsyncHandler.ts";
import { workspaceService } from "./workSpace.service.js";
import { AppError } from "../middlewares/errorHandler.ts";
export const workspaceController = {
createWorkspace: AsyncHandler(async (req: express.Request, res: express.Response) => {
    const { name, description, ownerId } = req.body;    
    if (!name || !ownerId) {
        throw new AppError('Name and ownerId are required', 400, 'MISSING_FIELDS');
    }   
    const workspace = await workspaceService.createWorkspace({ name, description, owner: { connect: { id: ownerId } } });
     res.status(200).json({
    success: true,
    message: "Draft deeds fetched successfully",
    result: workspace,
  });
}),

getWorkSpaceById: AsyncHandler(async (req: express.Request, res: express.Response) => {
const id = String(req.params.id);
const workSpace=await workspaceService.getWorkSpaceById(id);
if(!workSpace){
    throw new AppError('WorkSpace not found', 404, 'WORKSPACE_NOT_FOUND');  


}   res.status(200).json({
    success: true,
    message: "Draft deeds fetched successfully",
    result: workSpace,
  });
}),
getAllWorkSpaces:AsyncHandler(async(req:express.Request,res:express.Response)=>{
    const workSpaces=await workspaceService.getAllWorkSpaces();
     res.status(200).json(({
    success: true,
    message: "Draft deeds fetched successfully",
    result: workSpaces,
  }));
}),
updateWorkspace:AsyncHandler(async(req:express.Request,res:express.Response)=>{
    const id = String(req.params.id);  
    if(!id){
        throw new AppError('WorkSpace id is required', 400, 'WORKSPACE_ID_REQUIRED');  
    }
    const {name,description}=req.body;
    const updatedWorkSpace=await workspaceService.updateWorkspace(id,{name,description});
     res.status(200).json(({
    success: true,
    message: "Draft deeds fetched successfully",
    result: updatedWorkSpace,
  }));
}),
deleteWorkSpace:AsyncHandler(async(req:express.Request,res:express.Response)=>{
    const id = String(req.params.id);  

    if(!id){
      throw new AppError('WorkSpace id is required', 400, 'WORKSPACE_ID_REQUIRED');  
    }   
    const deletedWorkSpace=await workspaceService.deleteWorkSpace(id);
    if(!deletedWorkSpace){
        throw new AppError('WorkSpace not found', 404, 'WORKSPACE_NOT_FOUND');  
    }
     res.status(200).json(({
    success: true,
    message: "Draft deeds fetched successfully",
    result: deletedWorkSpace,
  }));
})  
  };