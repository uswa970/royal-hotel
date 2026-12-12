
import express from "express";

import {
    getUserContact,
    submitUserContact
} from "../controllers/userContactController.js";

const router = express.Router();

// CONTACT PAGE
router.get("/user/contact", getUserContact);

// SAVE CONTACT MESSAGE
router.post("/user/contact", submitUserContact);

export default router;
