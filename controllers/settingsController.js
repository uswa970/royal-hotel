
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configDirectory = path.join(__dirname, '../config');
const settingsPath = path.join(configDirectory, 'settings.json');

const defaultSettings = {
    hotelName: 'Royal Hotel',
    hotelEmail: '',
    hotelPhone: '',
    hotelAddress: '',
    currency: 'PKR',
    language: 'en',
    timezone: 'Asia/Karachi'
};

const supportedLanguages = ['en', 'ur', 'ar'];

async function readSettings() {
    try {
        const data = await fs.readFile(settingsPath, 'utf8');
        return { ...defaultSettings, ...JSON.parse(data) };
    } catch {
        await fs.mkdir(configDirectory, { recursive: true });
        await fs.writeFile(
            settingsPath,
            JSON.stringify(defaultSettings, null, 2)
        );
        return { ...defaultSettings };
    }
}

export const getSettings = async (req, res) => {
    try {
        const settings = await readSettings();

        res.render('admin/settings', {
            settings,
            success: req.query.success === '1'
        });
    } catch (error) {
        console.error('Get Settings Error:', error);
        res.status(500).send('Unable to load Settings');
    }
};

export const updateSettings = async (req, res) => {
    try {
        const language = supportedLanguages.includes(req.body.language)
            ? req.body.language
            : 'en';

        const settings = {
            hotelName: String(req.body.hotelName || 'Royal Hotel').trim(),
            hotelEmail: String(req.body.hotelEmail || '').trim(),
            hotelPhone: String(req.body.hotelPhone || '').trim(),
            hotelAddress: String(req.body.hotelAddress || '').trim(),
            currency: String(req.body.currency || 'PKR'),
            language,
            timezone: String(req.body.timezone || 'Asia/Karachi')
        };

        await fs.mkdir(configDirectory, { recursive: true });

        await fs.writeFile(
            settingsPath,
            JSON.stringify(settings, null, 2),
            'utf8'
        );

        res.redirect('/admin/settings?success=1');
    } catch (error) {
        console.error('Update Settings Error:', error);
        res.status(500).send('Unable to save Settings');
    }
};
