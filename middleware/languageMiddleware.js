
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const settingsPath = path.join(__dirname, '../config/settings.json');
const languagesPath = path.join(__dirname, '../languages');

const defaultSettings = {
    language: 'en'
};

function getTranslation(dictionary, key) {
    return key.split('.').reduce((value, part) => {
        return value && value[part] !== undefined
            ? value[part]
            : undefined;
    }, dictionary) ?? key;
}

export default async function languageMiddleware(req, res, next) {
    try {
        let settings = defaultSettings;

        try {
            const file = await fs.readFile(settingsPath, 'utf8');
            settings = { ...defaultSettings, ...JSON.parse(file) };
        } catch {
            // Default English will be used if settings file is unavailable.
        }

        const supportedLanguages = ['en', 'ur', 'ar'];

        const language = supportedLanguages.includes(settings.language)
            ? settings.language
            : 'en';

        const dictionaryFile = path.join(
            languagesPath,
            `${language}.json`
        );

        const dictionary = JSON.parse(
            await fs.readFile(dictionaryFile, 'utf8')
        );

        res.locals.currentLanguage = language;
        res.locals.langDir = language === 'en' ? 'ltr' : 'rtl';
        res.locals.translations = dictionary;

        res.locals.t = (key) => getTranslation(dictionary, key);

        next();
    } catch (error) {
        console.error('Language Middleware Error:', error);
        res.locals.currentLanguage = 'en';
        res.locals.langDir = 'ltr';
        res.locals.t = (key) => key;
        next();
    }
}
