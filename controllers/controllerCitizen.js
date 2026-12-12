
const Citizen = require("../models/ModelCitizen");
const { model } = require("../config/configAi");

function parseGeminiJson(rawText) {
    const cleaned = rawText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/, "")
        .trim();

    return JSON.parse(cleaned);
}

// POST /citizen/ocr-aadhaar
async function doExtractAadhaar(req, res) {
    try {
        if (
            !req.files ||
            (!req.files.frontpic && !req.files.backpic)
        ) {
            return res.status(400).json({
                status: false,
                msg: "Please upload at least one image.",
            });
        }

        const contents = [
            `Read the text visible in the supplied identity-card image(s).
Return a JSON object with these keys:
{
  "acardno": "",
  "name": "",
  "dob": "",
  "gender": "",
  "address": "",
  "city": ""
}
Use an empty string for any field that is missing or unclear.
Do not guess unreadable details. Return only the JSON object.
This is text extraction only, not identity verification.`,
        ];

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        for (const key of ["frontpic", "backpic"]) {
            const file = req.files[key];
            if (!file) continue;

            if (!allowedTypes.includes(file.mimetype)) {
                return res.status(400).json({
                    status: false,
                    msg: "Only JPG, PNG and WEBP images are allowed.",
                });
            }

            contents.push({
                inlineData: {
                    data: file.data.toString("base64"),
                    mimeType: file.mimetype,
                },
            });
        }

        const result = await model.generateContent(contents);
        const extracted = parseGeminiJson(result.response.text());

        const safeData = {
            acardno: String(extracted.acardno || ""),
            name: String(extracted.name || ""),
            dob: String(extracted.dob || ""),
            gender: String(extracted.gender || ""),
            address: String(extracted.address || ""),
            city: String(extracted.city || ""),
        };

        return res.json({
            status: true,
            extracted: safeData,
            msg: "Text extraction completed. Please verify all details.",
        });
    } catch (error) {
        console.error("Aadhaar OCR error:", error.message);

        return res.status(500).json({
            status: false,
            msg: "Could not extract details. Please try again.",
        });
    }
}

// POST /citizen/register
async function doCitizenRegister(req, res) {
    try {
        const {
            emailid,
            contact,
            acardno,
            name,
            dob,
            gender,
            address,
            city,
        } = req.body;

        const email = String(emailid || "").trim().toLowerCase();
        const phone = String(contact || "").trim();
        const aadhaar = String(acardno || "").replace(/\s/g, "");

        if (
            !email ||
            !/^\S+@\S+\.\S+$/.test(email) ||
            !/^\d{10}$/.test(phone) ||
            !/^\d{12}$/.test(aadhaar) ||
            !name?.trim() ||
            !dob ||
            !gender ||
            !address?.trim() ||
            !city?.trim()
        ) {
            return res.status(400).json({
                status: false,
                msg: "Please provide valid values for all required fields.",
            });
        }

        const citizen = await Citizen.create({
            emailid: email,
            contact: phone,
            acardno: aadhaar,
            name: name.trim(),
            dob,
            gender,
            address: address.trim(),
            city: city.trim(),
        });

        return res.status(201).json({
            status: true,
            msg: "Citizen registration successful.",
            citizen: {
                id: citizen._id,
                emailid: citizen.emailid,
                name: citizen.name,
                city: citizen.city,
            },
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                status: false,
                msg: "This email or Aadhaar number is already registered.",
            });
        }

        console.error("Citizen registration error:", error.message);

        return res.status(500).json({
            status: false,
            msg: "Registration failed. Please try again.",
        });
    }
}

module.exports = {
    doExtractAadhaar,
    doCitizenRegister,
};
