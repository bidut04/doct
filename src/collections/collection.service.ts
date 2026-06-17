import {
  type CollectionWithRequests,
  collectionRepository,
} from "./collections.reposetory.ts";
import type { Prisma } from "../../generated/prisma/client.js";

class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}

class BadRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BadRequestError";
  }
}

export const collectionService = {
  // Create a new collection
  createCollection: async (
    data: Prisma.CollectionCreateInput
  ): Promise<CollectionWithRequests> => {
    if (!data.name || data.name.trim() === "") {
      throw new BadRequestError("Collection name is required");
    }

    const collection = await collectionRepository.createCollection(data);
    return collection;
  },

  // Get a single collection by id (with its requests)
  getCollectionById: async (
    collectionId: string
  ): Promise<CollectionWithRequests> => {
    if (!collectionId) {
      throw new BadRequestError("Collection id is required");
    }

    const collection = await collectionRepository.getCollectionById(
      collectionId
    );

    if (!collection) {
      throw new NotFoundError(`Collection with id ${collectionId} not found`);
    }

    return collection;
  },

  // Get all collections (optionally scoped to a workspace)
  getAllCollections: async (
    workspaceId: string
  ): Promise<CollectionWithRequests[]> => {
    if (!workspaceId) {
      throw new BadRequestError("Workspace id is required");
    }

    const collections = await collectionRepository.getAllCollections(
      workspaceId
    );

    return collections;
  },

  // Update an existing collection
  updateCollection: async (
    collectionId: string,
    data: Prisma.CollectionUpdateInput
  ): Promise<CollectionWithRequests> => {
    if (!collectionId) {
      throw new BadRequestError("Collection id is required");
    }

    const existing = await collectionRepository.getCollectionById(
      collectionId
    );

    if (!existing) {
      throw new NotFoundError(`Collection with id ${collectionId} not found`);
    }

    if (
      data.name !== undefined &&
      typeof data.name === "string" &&
      data.name.trim() === ""
    ) {
      throw new BadRequestError("Collection name cannot be empty");
    }

    const updated = await collectionRepository.updateCollection(
      collectionId,
      data
    );

    return updated;
  },

  // Delete a collection
  deleteCollection: async (
    collectionId: string
  ): Promise<CollectionWithRequests> => {
    if (!collectionId) {
      throw new BadRequestError("Collection id is required");
    }

    const existing = await collectionRepository.getCollectionById(
      collectionId
    );

    if (!existing) {
      throw new NotFoundError(`Collection with id ${collectionId} not found`);
    }

    const deleted = await collectionRepository.deleteCollection(collectionId);
    return deleted;
  },

  // Duplicate a collection (with its requests)
  duplicateCollection: async (
    collectionId: string,
    newName?: string
  ): Promise<CollectionWithRequests> => {
    if (!collectionId) {
      throw new BadRequestError("Collection id is required");
    }

    const existing = await collectionRepository.getCollectionById(
      collectionId
    );

    if (!existing) {
      throw new NotFoundError(`Collection with id ${collectionId} not found`);
    }

    const duplicated = await collectionRepository.duplicateCollection(
      collectionId,
      newName ?? `${existing.name} (Copy)`
    );

    return duplicated;
  },
};