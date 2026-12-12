
const UserColRef = require("../models/ModelUser");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

// ================= SIGNUP =================

async function doUserSignup(req, resp) {
    try {
        const { emailid, pwd, utype } = req.body;

        if (!emailid || !pwd || !utype) {
            return resp.json({
                status: false,
                msg: "Please fill all fields"
            });
        }

        if (!["Citizen", "Vendor"].includes(utype)) {
            return resp.json({
                status: false,
                msg: "Invalid user type"
            });
        }

        let existingUser = await UserColRef.findOne({
            emailid: emailid.trim().toLowerCase()
        });

        if (existingUser) {
            return resp.json({
                status: false,
                msg: "Email already registered. Please use another email."
            });
        }

        const encryptedPassword = crypto
            .createHash("md5")
            .update(pwd)
            .digest("hex");

        let doc = new UserColRef({
            emailid: emailid.trim().toLowerCase(),
            pwd: encryptedPassword,
            utype: utype,
            status: 1
        });

        await doc.save();

        return resp.json({
            status: true,
            msg: `Welcome to EventMap, ${emailid}! Your account has been created successfully.`
        });

    } catch (err) {
        console.log("Signup Error:", err);

        return resp.status(500).json({
            status: false,
            msg: "Something went wrong during registration"
        });
    }
}


// ================= LOGIN =================

async function doUserLogin(req, resp) {
    try {
        const { emailid, pwd } = req.body;

        if (!emailid || !pwd) {
            return resp.json({
                status: false,
                msg: "Please enter email and password"
            });
        }

        let user = await UserColRef.findOne({
            emailid: emailid.trim().toLowerCase()
        });

        if (user == null) {
            return resp.json({
                status: false,
                msg: "Email is not registered"
            });
        }

        const hashedPassword = crypto
            .createHash("md5")
            .update(pwd)
            .digest("hex");

        if (user.pwd !== hashedPassword) {
            return resp.json({
                status: false,
                msg: "Incorrect password"
            });
        }

        if (user.status !== 1) {
            return resp.json({
                status: false,
                msg: "Your account is inactive"
            });
        }

        // JWT token generation after successful login
        let jtoken = jwt.sign(
            {
                emailid: user.emailid,
                utype: user.utype
            },
            process.env.SEC_KEY,
            { expiresIn: "1d" }
        );

        return resp.json({
            status: true,
            msg: "Welcome back to EventMap!",
            token: jtoken,
            emailid: user.emailid,
            utype: user.utype
        });

    } catch (err) {
        console.log("Login Error:", err);

        return resp.status(500).json({
            status: false,
            msg: "Something went wrong during login"
        });
    }
}


// ================= EXPORT =================

module.exports = { doUserSignup, doUserLogin };
