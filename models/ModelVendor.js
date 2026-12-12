
const mongoose = require("mongoose");

const colDesign = {
    emailid: {
        type: String,
        required: true,
        unique: true,
        index: true
    },

    name: String,
    contact: String,
    business: String,
    area: String,
    address: String,
    city: String,
    estd: String,
    selcate: [String],
    website: String,
    insta: String,


    shoppicurl: String,
    certpicurl: String,

    // Old fields — keep for backward compatibility
    shoppic: String,
    certpic: String,

    dos: {
        type: Date,
        default: Date.now
    },

    status: {
        type: String,
        default: "Pending"
    },

    starsum: {
        type: Number,
        default: 0
    },

    count: {
        type: Number,
        default: 0
    }
};

const ver = { versionKey: false };

const collectionObj = new mongoose.Schema(colDesign, ver);

const VendorColRef = mongoose.model("Vendors", collectionObj);

module.exports = VendorColRef;
