import Department from "../models/Department.js";

// =====================================
// SHOW ALL DEPARTMENTS
// =====================================
export const getDepartments = async (req, res) => {
    try {
        const search = req.query.search || "";

        const query = search
            ? {
                $or: [
                    { departmentName: { $regex: search, $options: "i" } },
                    { departmentCode: { $regex: search, $options: "i" } },
                    { managerName: { $regex: search, $options: "i" } },
                    { status: { $regex: search, $options: "i" } }
                ]
            }
            : {};

        const departments = await Department.find(query)
            .sort({ createdAt: -1 });

        const totalDepartments = await Department.countDocuments();
        const activeDepartments = await Department.countDocuments({
            status: "Active"
        });
        const inactiveDepartments = await Department.countDocuments({
            status: "Inactive"
        });

        res.render("admin/departments/index", {
            title: "Departments | Royal Hotel",
            departments,
            search,
            totalDepartments,
            activeDepartments,
            inactiveDepartments
        });

    } catch (error) {
        console.error("Get Departments Error:", error);
        res.status(500).send("Departments load nahi ho sake.");
    }
};


// =====================================
// SHOW ADD DEPARTMENT PAGE
// =====================================
export const showAddDepartment = (req, res) => {
    res.render("admin/departments/add", {
        title: "Add Department | Royal Hotel",
        error: null,
        department: {}
    });
};


// =====================================
// ADD DEPARTMENT
// =====================================
export const addDepartment = async (req, res) => {
    try {
        const {
            departmentName,
            departmentCode,
            managerName,
            description,
            status
        } = req.body;

        if (!departmentName || !departmentCode) {
            return res.status(400).render("admin/departments/add", {
                title: "Add Department | Royal Hotel",
                error: "Department Name aur Department Code required hain.",
                department: req.body
            });
        }

        await Department.create({
            departmentName,
            departmentCode,
            managerName,
            description,
            status
        });

        res.redirect("/admin/departments");

    } catch (error) {
        console.error("Add Department Error:", error);

        res.status(400).render("admin/departments/add", {
            title: "Add Department | Royal Hotel",
            error: error.code === 11000
                ? "Ye Department Code pehle se mojood hai."
                : error.message,
            department: req.body
        });
    }
};


// =====================================
// SHOW DEPARTMENT DETAILS
// =====================================
export const getDepartmentDetails = async (req, res) => {
    try {
        const department = await Department.findById(req.params.id);

        if (!department) {
            return res.status(404).send("Department nahi mila.");
        }

        res.render("admin/departments/detail", {
            title: "Department Details | Royal Hotel",
            department
        });

    } catch (error) {
        console.error("Department Details Error:", error);
        res.status(500).send("Department details load nahi ho sakin.");
    }
};


// =====================================
// SHOW EDIT DEPARTMENT PAGE
// =====================================
export const showEditDepartment = async (req, res) => {
    try {
        const department = await Department.findById(req.params.id);

        if (!department) {
            return res.status(404).send("Department nahi mila.");
        }

        res.render("admin/departments/edit", {
            title: "Edit Department | Royal Hotel",
            department,
            error: null
        });

    } catch (error) {
        console.error("Edit Department Page Error:", error);
        res.status(500).send("Edit page load nahi ho saka.");
    }
};


// =====================================
// UPDATE DEPARTMENT
// =====================================
export const updateDepartment = async (req, res) => {
    try {
        const {
            departmentName,
            departmentCode,
            managerName,
            description,
            status
        } = req.body;

        if (!departmentName || !departmentCode) {
            const department = await Department.findById(req.params.id);

            return res.status(400).render("admin/departments/edit", {
                title: "Edit Department | Royal Hotel",
                department: {
                    ...department.toObject(),
                    ...req.body
                },
                error: "Department Name aur Code required hain."
            });
        }

        await Department.findByIdAndUpdate(
            req.params.id,
            {
                departmentName,
                departmentCode,
                managerName,
                description,
                status
            },
            {
                runValidators: true
            }
        );

        res.redirect("/admin/departments");

    } catch (error) {
        console.error("Update Department Error:", error);

        const department = await Department.findById(req.params.id);

        res.status(400).render("admin/departments/edit", {
            title: "Edit Department | Royal Hotel",
            department: {
                ...department.toObject(),
                ...req.body
            },
            error: error.code === 11000
                ? "Ye Department Code pehle se mojood hai."
                : error.message
        });
    }
};


// =====================================
// DELETE DEPARTMENT
// =====================================
export const deleteDepartment = async (req, res) => {
    try {
        const department = await Department.findById(req.params.id);

        if (!department) {
            return res.status(404).send("Department nahi mila.");
        }

        await Department.findByIdAndDelete(req.params.id);

        res.redirect("/admin/departments");

    } catch (error) {
        console.error("Delete Department Error:", error);
        res.status(500).send("Department delete nahi ho saka.");
    }
};