import { z } from "zod";

export const householdSchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
    address: z
        .object({
            text: z.string().trim().max(200).optional(),
            lat: z.number().min(-90).max(90).optional(),
            lng: z.number().min(-180).max(180).optional(),
        })
        .optional(),
});

export const joinHouseholdSchema = z.object({
    inviteCode: z.string().trim().toUpperCase().length(8, "Invite code must be 8 characters"),
});