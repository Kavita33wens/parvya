
const express = require("express");
const fileUpload = require("express-fileupload");
const cors = require("cors");
require("dotenv").config();

const { doMongooseConnection } = require("./config/mongooseConnect");

const app = express();

// CORS
app.use(cors());

// File upload middleware — only once

app.use(cors({ origin:"https://frontend-parvya.vercel.app",credentials:true }));
app.use(fileUpload());

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Database connection
doMongooseConnection();

// Existing routes
const routerVendor = require("./routers/routerVendor");
const routerCitizen = require("./routers/routerCitizen");
const findVendorsRouter = require("./routers/routerFindVendors");
const routerFavs = require("./routers/routerFavs");
const routerUser = require("./routers/routerUser");

app.use("/vendor", routerVendor);
app.use("/citizen", routerCitizen);
app.use("/find-vendors", findVendorsRouter);
app.use("/favs", routerFavs);
app.use("/user", routerUser);


app.listen(2002, function () {
    console.log("Server Started on port 2002");
});
