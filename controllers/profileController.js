
import AdminProfile from '../models/AdminProfile.js';

// Display Admin Profile
export const getProfile = async (req, res) => {
    try {
        let admin = await AdminProfile.findOne();

        res.render('admin/profile', {
            admin: admin || {}
        });

    } catch (error) {
        console.error('Profile Fetch Error:', error);
        res.status(500).send('Unable to load Admin Profile');
    }
};


// Update Admin Profile
export const updateProfile = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            designation,
            department,
            address
        } = req.body;

        if (!name || !email) {
            return res.status(400).send(
                'Name and Email are required'
            );
        }

        await AdminProfile.findOneAndUpdate(
            {},
            {
                name,
                email,
                phone,
                designation,
                department,
                address
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        res.redirect('/admin/profile?success=updated');

    } catch (error) {
        console.error('Profile Update Error:', error);
        res.status(500).send('Unable to update Admin Profile');
    }
};
