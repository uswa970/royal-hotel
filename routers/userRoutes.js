
import express from "express";

import {
    getUserHome,
    getUserAbout,
    getUserFacility,
    getUserServices
} from "../controllers/userHomeController.js";

const router = express.Router();

// USER HOME
router.get("/user", getUserHome);

// ABOUT
router.get("/user/about", getUserAbout);

// FACILITIES
router.get("/user/facilities", getUserFacility);

// SERVICES
router.get("/user/services", getUserServices);

export default router;
