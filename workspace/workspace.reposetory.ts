import { Prisma } from "../generated/prisma/index.js";
import type { worksSpace } from "../generated/prisma/index.js";
import { prisma } from "../config/database.js";

export const WORKSPACE_FULL_INCLUDE = {
    owner: true,
    worksSpaceUsers: {
        include: {
            user: true,
        },
    },
} satisfies Prisma.worksSpaceInclude;

export type WorksSpaceWithRelations = Prisma.worksSpaceGetPayload<{ include: typeof WORKSPACE_FULL_INCLUDE }>;

export const workspaceRepository = {
    createWorkspace: async (data: Prisma.worksSpaceCreateInput): Promise<worksSpace> => {
        return prisma.worksSpace.create({ data });
    },

    getWorkSpaceById: async (id: string): Promise<WorksSpaceWithRelations | null> => {
        return await prisma.worksSpace.findUnique({
            where: { id },
            include: WORKSPACE_FULL_INCLUDE,
        });
    },

    getAllWorkSpaces: async (): Promise<WorksSpaceWithRelations[]> => {
        return await prisma.worksSpace.findMany({
            include: WORKSPACE_FULL_INCLUDE,
        });
    },

    deleteWorkSpace: async (id: string): Promise<worksSpace> => {
        return await prisma.worksSpace.delete({
            where: { id },
        });
    },

    updateWorkspace: async (id: string, data: Prisma.worksSpaceUpdateInput): Promise<worksSpace> => {
        return await prisma.worksSpace.update({
            where: { id },
            data,
        });
    },
};
