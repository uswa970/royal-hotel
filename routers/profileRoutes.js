
import express from 'express';

import {
    getProfile,
    updateProfile
} from '../controllers/profileController.js';

const router = express.Router();

// Display Profile
router.get('/', getProfile);

// Save Profile
router.post('/', updateProfile);

export default router;
