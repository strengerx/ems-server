import mongoose from "mongoose";

const { Schema, model } = mongoose;

const departmentSchema = new Schema(
    {
        name: { type: String, required: true, trim: true },
        description: { type: String, trim: true, default: "" },
        isactive: { type: Boolean, default: true }
    },
    { timestamps: true, versionKey: false }
);

const Department = model("Department", departmentSchema);

export default Department;
