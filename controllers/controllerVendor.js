
const VendorColRef = require("../models/ModelVendor");
const { getCloudinaryObject } = require("../config/ConfigCloud");

// Upload image buffer to Cloudinary
function uploadToCloudinary(file) {
    return new Promise((resolve, reject) => {
        if (!file || !file.data) {
            return reject(new Error("Invalid image file"));
        }

        if (!file.mimetype || !file.mimetype.startsWith("image/")) {
            return reject(new Error("Only image files are allowed"));
        }

        const cloudinary = getCloudinaryObject();

        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "EventMap/Vendors",
                resource_type: "image"
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result.secure_url);
            }
        );

        stream.end(file.data);
    });
}

// Vendor registration
async function doVendorSave(req, resp) {
    try {
        console.log("Request body:", req.body);
        console.log("Received files:", Object.keys(req.files || {}));

        const vendorData = { ...req.body };
        console.log("VENDOR BODY:", req.body);
        console.log("CITY RECEIVED:", req.body.city);
        console.log("FILES RECEIVED:", Object.keys(req.files || {}));

        // Upload shop image, if selected
        if (req.files && req.files.shoppic) {
            vendorData.shoppicurl = await uploadToCloudinary(
                req.files.shoppic
            );
        }

        // Upload certificate image, if selected
        if (req.files && req.files.certpic) {
            vendorData.certpicurl = await uploadToCloudinary(
                req.files.certpic
            );
        }

        // Save URLs, not raw file objects
        delete vendorData.shoppic;
        delete vendorData.certpic;

        const doc = new VendorColRef(vendorData);
        const result = await doc.save();

        console.log("Vendor saved:", result);

        return resp.status(201).json({
            status: true,
            message: "Vendor registered successfully",
            data: result
        });

    } catch (err) {
        console.log("Vendor save error:", err);

        return resp.status(500).json({
            status: false,
            message: err.message
        });
    }
}

// Find vendor
function doVendorFind(req, resp) {
    const eid = req.body.emailid;

    console.log("Searching vendor email:", eid);

    VendorColRef.findOne({ emailid: eid })
        .then((result) => {
            if (result) {
                return resp.json({
                    status: true,
                    msg: result
                });
            }

            return resp.json({
                status: false,
                msg: "Vendor record not found"
            });
        })
        .catch((err) => {
            console.log("Find error:", err);

            return resp.status(500).json({
                status: false,
                msg: err.message
            });
        });
}

// Update vendor
async function doVendorUpdate(req, resp) {
    try {
        console.log("Update API called");
        console.log("Update data:", req.body);
        console.log("Received files:", Object.keys(req.files || {}));

        const updateData = { ...req.body };

        // Upload new shop image only if user selected one
        if (req.files && req.files.shoppic) {
            updateData.shoppicurl = await uploadToCloudinary(
                req.files.shoppic
            );
        }

        // Upload new certificate only if user selected one
        if (req.files && req.files.certpic) {
            updateData.certpicurl = await uploadToCloudinary(
                req.files.certpic
            );
        }

        // Never save raw file fields in MongoDB
        delete updateData.shoppic;
        delete updateData.certpic;

        const result = await VendorColRef.findOneAndUpdate(
            { emailid: updateData.emailid },
            { $set: updateData },
            { new: true, runValidators: true }
        );

        if (result) {
            return resp.json({
                status: true,
                msg: "Vendor updated successfully",
                data: result
            });
        }

        return resp.json({
            status: false,
            msg: "Vendor not found with this email ID"
        });

    } catch (err) {
        console.log("Vendor update error:", err);

        return resp.status(500).json({
            status: false,
            msg: err.message
        });
    }
}

// Vendor Rating
async function doVendorRate(req, resp) {
    try {
        const { vendorEmail, stars } = req.body;

        if (!vendorEmail || !stars) {
            return resp.json({
                status: false,
                msg: "Vendor email and stars are required"
            });
        }

        if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
            return resp.json({
                status: false,
                msg: "Stars must be between 1 and 5"
            });
        }

        const result = await VendorColRef.findOneAndUpdate(
            { emailid: vendorEmail.toLowerCase().trim() },
            {
                $inc: {
                    starsum: stars,
                    count: 1
                }
            },
            { new: true }
        );

        if (!result) {
            return resp.json({
                status: false,
                msg: "Vendor not found"
            });
        }

        return resp.json({
            status: true,
            msg: "Rating submitted successfully",
            starsum: result.starsum,
            count: result.count,
            average: result.starsum / result.count
        });

    } catch (err) {
        console.log("Rating error:", err);

        return resp.status(500).json({
            status: false,
            msg: err.message
        });
    }
}

module.exports = {
    doVendorSave,
    doVendorFind,
    doVendorUpdate,
    doVendorRate
};
