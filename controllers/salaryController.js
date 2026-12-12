
import mongoose from "mongoose";
import Salary from "../models/Salary.js";
import Employee from "../models/Employee.js";


// EMPLOYEE NAME HELPER
const getEmployeeName = (employee) => {
    if (!employee) return "Employee";

    return (
        employee.name ||
        employee.employeeName ||
        employee.fullName ||
        [employee.firstName, employee.lastName].filter(Boolean).join(" ") ||
        "Unnamed Employee"
    );
};


// GET ALL SALARIES
export const getAllSalaries = async (req, res) => {
    try {
        // Get employees from database
        const employees = await Employee.find()
            .sort({ createdAt: -1 })
            .lean();

        // Get salary records
        const salaries = await Salary.find()
            .sort({ createdAt: -1 })
            .lean();

        const totalSalary = salaries.reduce(
            (sum, item) => sum + Number(item.salaryAmount || 0),
            0
        );

        const totalPaid = salaries.reduce(
            (sum, item) => sum + Number(item.paidAmount || 0),
            0
        );

        const totalPending = Math.max(0, totalSalary - totalPaid);

        res.render("admin/salaries/index", {
            title: "Salary Management | Royal Hotel",
            employees,
            salaries,
            totalSalary,
            totalPaid,
            totalPending,
            getEmployeeName,
            success: req.query.success || "",
            error: req.query.error || ""
        });

    } catch (error) {
        console.error("Get Salaries Error:", error);
        res.status(500).send("Unable to load salaries: " + error.message);
    }
};


// ADD NEW SALARY
export const addSalary = async (req, res) => {
    try {
        const {
            employeeId,
            salaryMonth,
            salaryAmount,
            paidAmount,
            paymentDate,
            paymentMethod,
            notes
        } = req.body;

        // Validate employee ID
        if (!mongoose.Types.ObjectId.isValid(employeeId)) {
            return res.redirect(
                "/admin/salaries?error=" +
                encodeURIComponent("Please select a valid employee.")
            );
        }

        // Validate month
        if (!/^\d{4}-\d{2}$/.test(salaryMonth || "")) {
            return res.redirect(
                "/admin/salaries?error=" +
                encodeURIComponent("Please select a valid salary month.")
            );
        }

        const monthNumber = Number(salaryMonth.split("-")[1]);

        if (monthNumber < 1 || monthNumber > 12) {
            return res.redirect(
                "/admin/salaries?error=" +
                encodeURIComponent("Invalid salary month.")
            );
        }

        // Validate amounts
        const amount = Number(salaryAmount);
        const paid = Number(paidAmount || 0);

        if (
            !Number.isFinite(amount) ||
            !Number.isFinite(paid) ||
            amount <= 0 ||
            paid < 0 ||
            paid > amount
        ) {
            return res.redirect(
                "/admin/salaries?error=" +
                encodeURIComponent("Invalid salary or paid amount.")
            );
        }

        // Validate payment method
        const allowedMethods = [
            "Cash",
            "Bank",
            "JazzCash",
            "EasyPaisa"
        ];

        const method = paymentMethod || "Cash";

        if (!allowedMethods.includes(method)) {
            return res.redirect(
                "/admin/salaries?error=" +
                encodeURIComponent("Invalid payment method.")
            );
        }

        // Find selected employee
        const employee = await Employee.findById(employeeId);

        if (!employee) {
            return res.redirect(
                "/admin/salaries?error=" +
                encodeURIComponent("Selected employee was not found.")
            );
        }

        // Prevent duplicate monthly salary
        const existingSalary = await Salary.findOne({
            employeeId,
            salaryMonth
        });

        if (existingSalary) {
            return res.redirect(
                "/admin/salaries?error=" +
                encodeURIComponent("Salary already exists for this employee and month.")
            );
        }

        // Validate payment date
        let validPaymentDate = null;

        if (paymentDate) {
            validPaymentDate = new Date(paymentDate);

            if (Number.isNaN(validPaymentDate.getTime())) {
                return res.redirect(
                    "/admin/salaries?error=" +
                    encodeURIComponent("Invalid payment date.")
                );
            }
        }

        // Calculate status
        let status = "Pending";

        if (paid > 0 && paid < amount) {
            status = "Partial";
        } else if (paid === amount) {
            status = "Paid";
        }

        // Save salary
        const salary = new Salary({
            employeeId,
            employeeName: getEmployeeName(employee),
            salaryMonth,
            salaryAmount: amount,
            paidAmount: paid,
            paymentDate: validPaymentDate,
            paymentMethod: method,
            notes: notes || "",
            status
        });

        await salary.save();

        return res.redirect(
            "/admin/salaries?success=" +
            encodeURIComponent("Salary added successfully.")
        );

    } catch (error) {
        console.error("Add Salary Error:", error);

        if (error.code === 11000) {
            return res.redirect(
                "/admin/salaries?error=" +
                encodeURIComponent("Salary already exists for this employee and month.")
            );
        }

        return res.redirect(
            "/admin/salaries?error=" +
            encodeURIComponent(error.message)
        );
    }
};


// UPDATE SALARY
export const updateSalary = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            salaryAmount,
            paidAmount,
            paymentDate,
            paymentMethod,
            notes
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.redirect(
                "/admin/salaries?error=" +
                encodeURIComponent("Invalid salary ID.")
            );
        }

        const salary = await Salary.findById(id);

        if (!salary) {
            return res.redirect(
                "/admin/salaries?error=" +
                encodeURIComponent("Salary record not found.")
            );
        }

        const amount = Number(salaryAmount);
        const paid = Number(paidAmount || 0);

        if (
            !Number.isFinite(amount) ||
            !Number.isFinite(paid) ||
            amount <= 0 ||
            paid < 0 ||
            paid > amount
        ) {
            return res.redirect(
                "/admin/salaries?error=" +
                encodeURIComponent("Invalid salary or paid amount.")
            );
        }

        const allowedMethods = [
            "Cash",
            "Bank",
            "JazzCash",
            "EasyPaisa"
        ];

        if (!allowedMethods.includes(paymentMethod)) {
            return res.redirect(
                "/admin/salaries?error=" +
                encodeURIComponent("Invalid payment method.")
            );
        }

        let validPaymentDate = null;

        if (paymentDate) {
            validPaymentDate = new Date(paymentDate);

            if (Number.isNaN(validPaymentDate.getTime())) {
                return res.redirect(
                    "/admin/salaries?error=" +
                    encodeURIComponent("Invalid payment date.")
                );
            }
        }

        salary.salaryAmount = amount;
        salary.paidAmount = paid;
        salary.paymentDate = validPaymentDate;
        salary.paymentMethod = paymentMethod;
        salary.notes = notes || "";

        if (paid === 0) {
            salary.status = "Pending";
        } else if (paid < amount) {
            salary.status = "Partial";
        } else {
            salary.status = "Paid";
        }

        await salary.save();

        return res.redirect(
            "/admin/salaries?success=" +
            encodeURIComponent("Salary updated successfully.")
        );

    } catch (error) {
        console.error("Update Salary Error:", error);

        return res.redirect(
            "/admin/salaries?error=" +
            encodeURIComponent(error.message)
        );
    }
};


// DELETE SALARY
export const deleteSalary = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.redirect(
                "/admin/salaries?error=" +
                encodeURIComponent("Invalid salary ID.")
            );
        }

        const salary = await Salary.findByIdAndDelete(id);

        if (!salary) {
            return res.redirect(
                "/admin/salaries?error=" +
                encodeURIComponent("Salary record not found.")
            );
        }

        return res.redirect(
            "/admin/salaries?success=" +
            encodeURIComponent("Salary deleted successfully.")
        );

    } catch (error) {
        console.error("Delete Salary Error:", error);

        return res.redirect(
            "/admin/salaries?error=" +
            encodeURIComponent(error.message)
        );
    }
};


// EMPLOYEE SALARY HISTORY
export const getEmployeeSalaries = async (req, res) => {
    try {
        const { employeeId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(employeeId)) {
            return res.status(400).send("Invalid employee ID.");
        }

        const employee = await Employee.findById(employeeId);

        if (!employee) {
            return res.status(404).send("Employee not found.");
        }

        const salaries = await Salary.find({ employeeId })
            .sort({ salaryMonth: -1 })
            .lean();

        const totalSalary = salaries.reduce(
            (sum, item) => sum + Number(item.salaryAmount || 0),
            0
        );

        const totalPaid = salaries.reduce(
            (sum, item) => sum + Number(item.paidAmount || 0),
            0
        );

        const totalPending = Math.max(0, totalSalary - totalPaid);

        res.render("user/salary", {
            title: "My Salary | Royal Hotel",
            employee,
            salaries,
            totalSalary,
            totalPaid,
            totalPending,
            getEmployeeName
        });

    } catch (error) {
        console.error("Employee Salary Error:", error);
        res.status(500).send("Unable to load employee salary: " + error.message);
    }
};
