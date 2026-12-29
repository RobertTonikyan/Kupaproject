import { InferSchemaType, Schema, model } from "mongoose";

const membershipSchema = new Schema (
    {
        household: { type: Schema.Types.ObjectId, ref: "Household", required: true},
        user: {  type: Schema.Types.ObjectId, ref: "User", required: true},
        role: { type: String, enum: ["owner" , "member"], default: "member"},
    },
    { timestamps: true }
);

membershipSchema.index({ household: 1, user: 1}, { unique: true});

export type MembershipType = InferSchemaType<typeof membershipSchema>

export const Membership = model("Membership", membershipSchema);