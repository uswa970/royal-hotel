
import UserContact from "../models/UserContact.js";

// GET CONTACT PAGE
export const getUserContact = (req, res) => {
    res.render("user/contact", {
        title: "Royal Hotel | Contact Us",
        success: null,
        error: null
    });
};

// SAVE CONTACT MESSAGE
export const submitUserContact = async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        if (
            !name?.trim() ||
            !email?.trim() ||
            !subject?.trim() ||
            !message?.trim()
        ) {
            return res.status(400).render("user/contact", {
                title: "Royal Hotel | Contact Us",
                success: null,
                error: "Please fill in all fields."
            });
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            return res.status(400).render("user/contact", {
                title: "Royal Hotel | Contact Us",
                success: null,
                error: "Please enter a valid email address."
            });
        }

        await UserContact.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            subject: subject.trim(),
            message: message.trim()
        });

        return res.status(201).render("user/contact", {
            title: "Royal Hotel | Contact Us",
            success: "Your message has been saved successfully!",
            error: null
        });

    } catch (error) {
        return res.status(500).render("user/contact", {
            title: "Royal Hotel | Contact Us",
            success: null,
            error: "Message could not be saved. Please try again."
        });
    }
};
