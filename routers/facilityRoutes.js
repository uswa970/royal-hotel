
import express from 'express';

import {
    getFacilities,
    getAddFacility,
    createFacility,
    getFacilityDetails,
    getEditFacility,
    updateFacility,
    deleteFacility
} from '../controllers/facilityController.js';

const router = express.Router();

router.get('/', getFacilities);

router.get('/add', getAddFacility);

router.post('/add', createFacility);

router.get('/details/:id', getFacilityDetails);

router.get('/edit/:id', getEditFacility);

router.post('/edit/:id', updateFacility);

router.post('/delete/:id', deleteFacility);

export default router;
