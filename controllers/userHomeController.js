import UserContact from "../models/UserContact.js";

/* =========================================
   ROYAL HOTEL - USER HOME CONTROLLER
========================================= */

// HOME PAGE
export const getUserHome = (req, res) => {
    res.render("user/home", {
        title: "Royal Hotel | Home"
    });
};


// ABOUT PAGE
export const getUserAbout = (req, res) => {
    res.render("user/about", {
        title: "Royal Hotel | About Us"
    });
};


// FACILITIES PAGE
export const getUserFacility = (req, res) => {
    res.render("user/facilities", {
        title: "Royal Hotel | Facilities"
    });
};


// SERVICES PAGE
export const getUserServices = (req, res) => {
    res.render("user/services", {
        title: "Royal Hotel | Services"
    });
};


// CONTACT PAGE
export const getUserContact = (req, res) => {
    res.render("user/contact", {
        title: "Royal Hotel | Contact Us",
        success: null,
        error: null
    });
};


// CONTACT FORM SUBMIT
export const submitUserContact = (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        // Required field validation
        if (!name || !email || !subject || !message) {
            return res.status(400).render("user/contact", {
                title: "Royal Hotel | Contact Us",
                success: null,
                error: "Please fill in all fields."
            });
        }

        // Basic email validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            return res.status(400).render("user/contact", {
                title: "Royal Hotel | Contact Us",
                success: null,
                error: "Please enter a valid email address."
            });
        }

        // Length validation
        if (
            name.trim().length > 100 ||
            email.trim().length > 150 ||
            subject.trim().length > 150 ||
            message.trim().length > 3000
        ) {
            return res.status(400).render("user/contact", {
                title: "Royal Hotel | Contact Us",
                success: null,
                error: "Some fields exceed the allowed length."
            });
        }

        /*
          Contact form validation completed.

          Database saving / email sending is not included here.
          Add a Contact model or email service when required.
        */

        return res.render("user/contact", {
            title: "Royal Hotel | Contact Us",
            success: "Thank you! Your message has been received.",
            error: null
        });

    } catch (error) {
        console.error("Contact Form Error:", error);

        return res.status(500).render("user/contact", {
            title: "Royal Hotel | Contact Us",
            success: null,
            error: "Something went wrong. Please try again."
        });
    }
};
