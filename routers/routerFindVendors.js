const express = require("express");
const router = express.Router();

const {
    getCities,
    getEvents,
    getServices,
    searchVendors,
} = require("../controllers/controllerFindVendors");

router.get("/cities", getCities);
router.get("/events", getEvents);
router.get("/services", getServices);
router.get("/search", searchVendors);

module.exports = router;