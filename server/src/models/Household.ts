import { InferSchemaType, Schema, model } from "mongoose";

const householdSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    address: {
      text: { type: String, trim: true },
      lat: Number,
      lng: Number,
    },
    inviteCode: { type: String, required: true, unique: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export type HouseholdType = InferSchemaType<typeof householdSchema>;

export const Household = model("Household", householdSchema);