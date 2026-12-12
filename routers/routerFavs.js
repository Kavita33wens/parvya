
const express = require("express");
const router = express.Router();

const {
    addToWishlist,
    getWishlist,
    removeFromWishlist
} = require("../controllers/controllerFavs");

router.post("/add", addToWishlist);
router.get("/:citizenEmail", getWishlist);
router.delete("/remove", removeFromWishlist);

module.exports = router;
