
const mongoose = require("mongoose");
const Vendor = require("../models/ModelVendor");

const getCollection = (name) => mongoose.connection.db.collection(name);

const clean = (value) =>
    typeof value === "string" ? value.trim() : "";

const escapeRegex = (value) =>
    String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /find-vendors/cities
async function getCities(req, res) {
    try {
        const vendors = await Vendor.find().lean();

        const cities = vendors
            .map((vendor) => clean(vendor.city))
            .filter(Boolean);

        return res.json([...new Set(cities)].sort());
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

// GET /find-vendors/events
async function getEvents(req, res) {
    try {
        const events = await getCollection("events")
            .find({})
            .toArray();

        const result = events
            .map((item) => ({
                eventName: clean(
                    item.eventName ||
                    item.name ||
                    item.event ||
                    item.title
                )
            }))
            .filter((item) => item.eventName);

        return res.json(result);
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

// GET /find-vendors/services?event=Birthday
async function getServices(req, res) {
    try {
        const event = clean(req.query.event);

        if (!event) {
            return res.json([]);
        }

        const events = await getCollection("events")
            .find({})
            .toArray();

        const record = events.find((item) => {
            const eventName = clean(
                item.eventName ||
                item.name ||
                item.event ||
                item.title
            );

            return eventName.toLowerCase() === event.toLowerCase();
        });

        return res.json(
            Array.isArray(record?.services)
                ? record.services
                : []
        );
    } catch (error) {
        console.error("Get services error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
}

// GET /find-vendors/search?city=...&event=...&service=...
async function searchVendors(req, res) {
    try {
        const city = clean(req.query.city);
        const event = clean(req.query.event);
        const service = clean(req.query.service);

        if (!city || !event || !service) {
            return res.status(400).json({
                message: "Please select city, event and service."
            });
        }

        const vendors = await Vendor.find({
            city: {
                $regex: `^${escapeRegex(city)}$`,
                $options: "i"
            }
        }).lean();

        const results = vendors.filter((vendor) => {

            // Vendor services/categories
            const categories = [
                ...(Array.isArray(vendor.categories) ? vendor.categories : []),
                ...(Array.isArray(vendor.services) ? vendor.services : []),
                ...(Array.isArray(vendor.servicesOffered)
                    ? vendor.servicesOffered
                    : []),
                ...(Array.isArray(vendor.selcate) ? vendor.selcate : [])
            ];

            const hasService = categories.some((item) => {
                const name =
                    typeof item === "string"
                        ? item
                        : item?.serviceName ||
                        item?.name ||
                        item?.category ||
                        "";

                return String(name)
                    .split(",")
                    .some((serviceName) =>
                        clean(serviceName).toLowerCase() ===
                        service.toLowerCase()
                    );
            });

            // Vendor events
            const vendorEvents = [
                ...(Array.isArray(vendor.events) ? vendor.events : []),
                ...(Array.isArray(vendor.event) ? vendor.event : []),
                vendor.eventName
            ];

            const hasEventData = vendorEvents.some(Boolean);

            const hasEvent = vendorEvents.some((item) => {
                const name =
                    typeof item === "string"
                        ? item
                        : item?.eventName || item?.name || "";

                return clean(name).toLowerCase() ===
                    event.toLowerCase();
            });

            return hasService && (!hasEventData || hasEvent);
        });

        // Normalize image fields for frontend
        const formattedResults = results.map((vendor) => ({
            ...vendor,

            shoppicurl:
                vendor.shoppicurl ||
                vendor.shoppic ||
                "",

            certpicurl:
                vendor.certpicurl ||
                vendor.certpic ||
                ""
        }));

        console.log("Matching vendors:", formattedResults.length);

        return res.json(formattedResults);

    } catch (error) {
        console.error("Vendor search error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
}

module.exports = {
    getCities,
    getEvents,
    getServices,
    searchVendors
};
