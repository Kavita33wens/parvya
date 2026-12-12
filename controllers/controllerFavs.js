
const mongoose = require("mongoose");
const Vendor = require("../models/ModelVendor");

const getCollection = (name) =>
    mongoose.connection.db.collection(name);

const clean = (value) =>
    typeof value === "string" ? value.trim() : "";

// POST /favs/add
async function addToWishlist(req, res) {
    try {
        const citizenEmail = clean(req.body.citizenEmail).toLowerCase();
        const vendorEmail = clean(req.body.vendorEmail).toLowerCase();

        if (!citizenEmail || !vendorEmail) {
            return res.status(400).json({
                status: false,
                message: "Citizen email and vendor email are required."
            });
        }

        // Verify vendor exists
        const vendor = await Vendor.findOne({
            emailid: {
                $regex: `^${vendorEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                $options: "i"
            }
        }).lean();

        if (!vendor) {
            return res.status(404).json({
                status: false,
                message: "Vendor not found."
            });
        }

        const favs = getCollection("favs");

        // One document per citizen; avoid duplicate vendor emails
        await favs.updateOne(
            { citizenEmail },
            {
                $addToSet: { vendorEmails: vendor.emailid },
                $setOnInsert: { citizenEmail }
            },
            { upsert: true }
        );

        return res.json({
            status: true,
            message: "Vendor added to wishlist."
        });
    } catch (error) {
        console.error("Add wishlist error:", error);
        return res.status(500).json({
            status: false,
            message: error.message
        });
    }
}

// GET /favs/:citizenEmail
async function getWishlist(req, res) {
    try {
        const citizenEmail = clean(req.params.citizenEmail).toLowerCase();

        if (!citizenEmail) {
            return res.status(400).json({
                status: false,
                message: "Citizen email is required."
            });
        }

        const record = await getCollection("favs").findOne({
            citizenEmail
        });

        const vendorEmails = record?.vendorEmails || [];

        const vendors = vendorEmails.length
            ? await Vendor.find({
                emailid: { $in: vendorEmails }
            }).lean()
            : [];

        return res.json({
            status: true,
            citizenEmail,
            vendors
        });
    } catch (error) {
        console.error("Get wishlist error:", error);
        return res.status(500).json({
            status: false,
            message: error.message
        });
    }
}

// DELETE /favs/remove
async function removeFromWishlist(req, res) {
    try {
        const citizenEmail = clean(req.body.citizenEmail).toLowerCase();
        const vendorEmail = clean(req.body.vendorEmail);

        if (!citizenEmail || !vendorEmail) {
            return res.status(400).json({
                status: false,
                message: "Citizen email and vendor email are required."
            });
        }

        await getCollection("favs").updateOne(
            { citizenEmail },
            { $pull: { vendorEmails: vendorEmail } }
        );

        return res.json({
            status: true,
            message: "Vendor removed from wishlist."
        });
    } catch (error) {
        console.error("Remove wishlist error:", error);
        return res.status(500).json({
            status: false,
            message: error.message
        });
    }
}

module.exports = {
    addToWishlist,
    getWishlist,
    removeFromWishlist
};
