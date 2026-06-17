import { type WorksSpaceWithRelations, workspaceRepository } from "./workspace.reposetory.js";
import { Prisma } from "../generated/prisma/index.js";

export const workspaceService = {
   createWorkspace: async (data: Prisma.worksSpaceCreateInput): Promise<WorksSpaceWithRelations | null> => {
      const workspace = await workspaceRepository.createWorkspace(data);
      return await workspaceRepository.getWorkSpaceById(workspace.id);
   },

   getWorkSpaceById:async(id:string):Promise<WorksSpaceWithRelations |null>=>{
    const workspace = await workspaceRepository.getWorkSpaceById(id);
    return workspace;
   },
    getAllWorkSpaces: async (): Promise<WorksSpaceWithRelations[]> => {
        return await workspaceRepository.getAllWorkSpaces();
    },
    updateWorkspace: async (id: string, data: Prisma.worksSpaceUpdateInput): Promise<WorksSpaceWithRelations | null> => {
        await workspaceRepository.updateWorkspace(id, data);
        return await workspaceRepository.getWorkSpaceById(id);
    },
    deleteWorkSpace: async (id: string): Promise<WorksSpaceWithRelations | null> => {
        const workspace = await workspaceRepository.getWorkSpaceById(id);
        if (!workspace) return null;
        await workspaceRepository.deleteWorkSpace(id);
        return workspace;
    },
};
