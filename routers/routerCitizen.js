
const express = require("express");
const router = express.Router();

const {
    doExtractAadhaar,
    doCitizenRegister,
} = require("../controllers/controllerCitizen");

router.post("/ocr-aadhaar", doExtractAadhaar);
router.post("/register", doCitizenRegister);

module.exports = router;
