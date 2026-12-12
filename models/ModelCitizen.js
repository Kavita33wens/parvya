
const mongoose = require("mongoose");

const citizenSchema = new mongoose.Schema(
    {
        emailid: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        contact: {
            type: String,
            required: true,
        },
        acardno: {
            type: String,
            required: true,
            unique: true,
            select: false,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        dob: {
            type: String,
            required: true,
        },
        gender: {
            type: String,
            required: true,
        },
        address: {
            type: String,
            required: true,
        },
        city: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

module.exports = mongoose.model("Citizen", citizenSchema);
