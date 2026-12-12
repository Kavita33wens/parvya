
const express = require("express");

const {doVendorSave,doVendorFind,doVendorUpdate,doVendorRate} = require("../controllers/controllerVendor");

let router = express.Router();

router.post("/save", doVendorSave);
router.post("/do-find", doVendorFind);
router.post("/update", doVendorUpdate);
router.post("/rate", doVendorRate);

module.exports = router;
