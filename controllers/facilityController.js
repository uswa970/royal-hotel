
import Facility from '../models/Facility.js';

// GET ALL FACILITIES
export const getFacilities = async (req, res) => {
    try {
        const search = req.query.search || '';

        const filter = search
            ? {
                $or: [
                    { facilityName: { $regex: search, $options: 'i' } },
                    { facilityType: { $regex: search, $options: 'i' } },
                    { facilityId: { $regex: search, $options: 'i' } },
                    { location: { $regex: search, $options: 'i' } },
                    { status: { $regex: search, $options: 'i' } }
                ]
            }
            : {};

        const facilities = await Facility.find(filter).sort({
            createdAt: -1
        });

        const totalFacilities = await Facility.countDocuments();

        const availableFacilities = await Facility.countDocuments({
            status: 'Available'
        });

        const unavailableFacilities = await Facility.countDocuments({
            status: 'Unavailable'
        });

        const maintenanceFacilities = await Facility.countDocuments({
            status: 'Maintenance'
        });

        res.render('admin/facilities/index', {
            facilities,
            search,
            totalFacilities,
            availableFacilities,
            unavailableFacilities,
            maintenanceFacilities
        });

    } catch (error) {
        console.error('Get Facilities Error:', error);
        res.status(500).send('Unable to load facilities.');
    }
};


// SHOW ADD FACILITY PAGE
export const getAddFacility = (req, res) => {
    res.render('admin/facilities/add');
};


// CREATE FACILITY
export const createFacility = async (req, res) => {
    try {
        const {
            facilityName,
            facilityType,
            description,
            location,
            openingTime,
            closingTime,
            capacity,
            charges,
            status
        } = req.body;

        if (!facilityName || !facilityType || !description || !location) {
            return res.status(400).send('Please fill all required fields.');
        }

        await Facility.create({
            facilityName,
            facilityType,
            description,
            location,
            openingTime,
            closingTime,
            capacity: capacity || 0,
            charges: charges || 0,
            status: status || 'Available'
        });

        res.redirect('/admin/facilities');

    } catch (error) {
        console.error('Create Facility Error:', error);
        res.status(500).send('Unable to add facility.');
    }
};


// SHOW FACILITY DETAILS
export const getFacilityDetails = async (req, res) => {
    try {
        const facility = await Facility.findById(req.params.id);

        if (!facility) {
            return res.status(404).send('Facility not found.');
        }

        res.render('admin/facilities/detail', { facility });

    } catch (error) {
        console.error('Facility Details Error:', error);
        res.status(500).send('Unable to load facility details.');
    }
};


// SHOW EDIT PAGE
export const getEditFacility = async (req, res) => {
    try {
        const facility = await Facility.findById(req.params.id);

        if (!facility) {
            return res.status(404).send('Facility not found.');
        }

        res.render('admin/facilities/edit', { facility });

    } catch (error) {
        console.error('Edit Facility Page Error:', error);
        res.status(500).send('Unable to load edit page.');
    }
};


// UPDATE FACILITY
export const updateFacility = async (req, res) => {
    try {
        const {
            facilityName,
            facilityType,
            description,
            location,
            openingTime,
            closingTime,
            capacity,
            charges,
            status
        } = req.body;

        const facility = await Facility.findByIdAndUpdate(
            req.params.id,
            {
                facilityName,
                facilityType,
                description,
                location,
                openingTime,
                closingTime,
                capacity: capacity || 0,
                charges: charges || 0,
                status
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!facility) {
            return res.status(404).send('Facility not found.');
        }

        res.redirect('/admin/facilities');

    } catch (error) {
        console.error('Update Facility Error:', error);
        res.status(500).send('Unable to update facility.');
    }
};


// DELETE FACILITY
export const deleteFacility = async (req, res) => {
    try {
        const facility = await Facility.findByIdAndDelete(req.params.id);

        if (!facility) {
            return res.status(404).send('Facility not found.');
        }

        res.redirect('/admin/facilities');

    } catch (error) {
        console.error('Delete Facility Error:', error);
        res.status(500).send('Unable to delete facility.');
    }
};
