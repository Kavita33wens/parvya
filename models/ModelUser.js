const mongoose = require("mongoose");

let colDesign = {
    emailid: {
        type: String,
        required: true,
        unique: true,
        index: true
    },

    pwd: {
        type: String,
        required: true
    },

    utype: {
        type: String,
        required: true,
        enum: ["Citizen", "Vendor"]
    },

    status: {
        type: Number,
        default: 1
    }
};

let ver = { versionKey: false };

let SchemaClass = mongoose.Schema;
let collectionObj = new SchemaClass(colDesign, ver);

let UserColRef = mongoose.model("Users", collectionObj);

module.exports = UserColRef;