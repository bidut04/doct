import type { Prisma, Collection, request } from "../../generated/prisma/client.js";
import { prisma } from "../../config/database.ts";


// Use this when you need a Collection along with its Requests
export const COLLECTION_WITH_REQUESTS = {
  requests: {
    select: {
      id: true,
     // name: true,
      path: true,
      method: true,
      headers: true,
      body: true,
    },
  },
} as const;

// Type helper: a Collection enriched with the include above
export type CollectionWithRequests = Collection & { requests: request[] };

// ============================================
// REPOSITORY
// ============================================

export const collectionRepository = {
  createCollection: async (
    data: Prisma.CollectionCreateInput
  ): Promise<Collection> => {
    return prisma.collection.create({ data });
  },

  getCollectionById: async (
    id: string
  ): Promise<CollectionWithRequests | null> => {
    return prisma.collection.findUnique({
      where: { id },
      include: COLLECTION_WITH_REQUESTS,
    });
  },

  getCollectionsByWorkspace: async (
    workspaceId: string
  ): Promise<Collection[]> => {
    return prisma.collection.findMany({
      where: { worksSpaceId: workspaceId },
      orderBy: { createdAt: "asc" },
    });
  },

  updateCollection: async (
    id: string,
    data: Prisma.CollectionUpdateInput
  ): Promise<Collection> => {
    return prisma.collection.update({
      where: { id },
      data,
    });
  },

  deleteCollection: async (id: string): Promise<Collection> => {
    return prisma.collection.delete({
      where: { id },
    });
  },

  getAllCollections: async (workspaceId: string): Promise<CollectionWithRequests[]> => {
    return prisma.collection.findMany({
      where: { worksSpaceId: workspaceId },
      include: COLLECTION_WITH_REQUESTS,
      orderBy: { createdAt: "asc" },
    });
  }
};