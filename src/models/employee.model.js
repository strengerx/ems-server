import mongoose from "mongoose";

const { Schema, model } = mongoose;

const employeeSchema = new Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        password: { type: String, required: true, select: false },
        role: { type: String, enum: ["employee", "admin"], default: "employee" },
        active: { type: Boolean, default: true }
    },
    { timestamps: true, versionKey: false }
);

employeeSchema.methods.toJSON = function () {
    const obj = this.toObject();
    delete obj.password;
    return obj;
};

const Employee = model("Employee", employeeSchema);

export default Employee;
