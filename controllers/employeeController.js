
import Employee from "../models/Employee.js";

export const getEmployees = async (req, res) => {
    try {
        const search = req.query.search || "";

        const employees = await Employee.find({
            $or: [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { employeeId: { $regex: search, $options: "i" } },
                { department: { $regex: search, $options: "i" } }
            ]
        }).sort({ createdAt: -1 }).lean();

        res.render("admin/employees/index", {
            title: "Employee Management | Royal Hotel",
            employees,
            search
        });

    } catch (error) {
        console.error("Get Employees Error:", error);
        res.status(500).send("Unable to load employees: " + error.message);
    }
};

export const showAddEmployee = (req, res) => {
    res.render("admin/employees/add", {
        title: "Add Employee | Royal Hotel",
        error: null
    });
};

export const addEmployee = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            gender,
            position,
            department,
            salary,
            joiningDate,
            address,
            status
        } = req.body;

        const existingEmployee = await Employee.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingEmployee) {
            return res.status(400).render("admin/employees/add", {
                title: "Add Employee | Royal Hotel",
                error: "This email is already registered."
            });
        }

        const employeeId = "EMP-" + Date.now();

        await Employee.create({
            employeeId,
            name,
            email,
            phone,
            gender,
            position,
            department,
            salary: Number(salary),
            joiningDate,
            address,
            status
        });

        res.redirect("/admin/employees");

    } catch (error) {
        console.error("Add Employee Error:", error);

        res.status(500).render("admin/employees/add", {
            title: "Add Employee | Royal Hotel",
            error: error.message
        });
    }
};

export const getEmployeeDetails = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id).lean();

        if (!employee) {
            return res.status(404).send("Employee not found");
        }

        res.render("admin/employees/detail", {
            title: "Employee Details | Royal Hotel",
            employee
        });

    } catch (error) {
        console.error("Employee Details Error:", error);
        res.status(500).send("Unable to load employee details");
    }
};

export const showEditEmployee = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id).lean();

        if (!employee) {
            return res.status(404).send("Employee not found");
        }

        res.render("admin/employees/edit", {
            title: "Edit Employee | Royal Hotel",
            employee,
            error: null
        });

    } catch (error) {
        console.error("Edit Employee Page Error:", error);
        res.status(500).send("Unable to open edit page");
    }
};

export const updateEmployee = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            gender,
            position,
            department,
            salary,
            joiningDate,
            address,
            status
        } = req.body;

        const existingEmail = await Employee.findOne({
            email: email.trim().toLowerCase(),
            _id: { $ne: req.params.id }
        });

        if (existingEmail) {
            const employee = await Employee.findById(req.params.id).lean();

            return res.status(400).render("admin/employees/edit", {
                title: "Edit Employee | Royal Hotel",
                employee,
                error: "This email is already used by another employee."
            });
        }

        const employee = await Employee.findByIdAndUpdate(
            req.params.id,
            {
                name,
                email,
                phone,
                gender,
                position,
                department,
                salary: Number(salary),
                joiningDate,
                address,
                status
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!employee) {
            return res.status(404).send("Employee not found");
        }

        res.redirect("/admin/employees");

    } catch (error) {
        console.error("Update Employee Error:", error);
        res.status(500).send("Unable to update employee: " + error.message);
    }
};

export const deleteEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(req.params.id);

        if (!employee) {
            return res.status(404).send("Employee not found");
        }

        res.redirect("/admin/employees");

    } catch (error) {
        console.error("Delete Employee Error:", error);
        res.status(500).send("Unable to delete employee");
    }
};
