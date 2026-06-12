import { z } from "zod";

// ---------------------------------------------------------
// Zod Schemas
// ---------------------------------------------------------

export const ProfileSchemaV1 = z.object({
  version: z.literal(1),
  username: z.string().min(1),
  bio: z.string(),
  public_key: z.string().min(1),
  avatar_blob_ref: z.string().optional(),
  created_at: z.number(),
  updated_at: z.number(),
});

export const MessageSchemaV1 = z.object({
  version: z.literal(1),
  message_uuid: z.string().uuid(),
  sender: z.string().min(1),
  recipient: z.string().min(1),
  text_content: z.string(),
  photo_blob_ref: z.string().optional(),
  symmetric_key: z.string().optional(),
  created_at: z.number(),
  updated_at: z.number(),
});

export const CapsuleMetaSchemaV1 = z.object({
  version: z.literal(1),
  capsule_uuid: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  is_private: z.boolean(),
  cover_photo_ref: z.string().optional(),
  created_at: z.number(),
  updated_at: z.number(),
});

export const CapsuleEntrySchemaV1 = z.object({
  version: z.literal(1),
  entry_uuid: z.string().uuid(),
  capsule_uuid: z.string().uuid(),
  title: z.string().optional(),
  text_content: z.string().optional(),
  photo_blob_ref: z.string().optional(),
  symmetric_key: z.string().optional(),
  created_at: z.number(),
  updated_at: z.number(),
});

// ---------------------------------------------------------
// Inferred TypeScript Interfaces
// ---------------------------------------------------------

export type ProfileV1 = z.infer<typeof ProfileSchemaV1>;
export type MessageV1 = z.infer<typeof MessageSchemaV1>;
export type CapsuleMetaV1 = z.infer<typeof CapsuleMetaSchemaV1>;
export type CapsuleEntryV1 = z.infer<typeof CapsuleEntrySchemaV1>;

// ---------------------------------------------------------
// Validation Functions
// ---------------------------------------------------------

export function validateProfilePayload(payload: unknown): ProfileV1 {
  return ProfileSchemaV1.parse(payload);
}

export function validateMessagePayload(payload: unknown): MessageV1 {
  return MessageSchemaV1.parse(payload);
}

export function validateCapsulePayload(payload: unknown): CapsuleMetaV1 {
  return CapsuleMetaSchemaV1.parse(payload);
}

export function validateCapsuleEntryPayload(payload: unknown): CapsuleEntryV1 {
  return CapsuleEntrySchemaV1.parse(payload);
}
