import express from "express";
import cors from "cors";
import db from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

// Testing route
app.get("/", (req, res) => {
    res.send("Welcome to the Farmer Bank API");
});

// ==========================================
// FARMER DETAILS ROUTES
// ==========================================

// GET all farmers
app.get('/farmers', (req, res) => {
    const sql = 'SELECT * FROM Farmer_Details';
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// POST a new farmer
app.post('/farmers', (req, res) => {
    const { First_Name, Last_Name, Email_ID, Date_of_Birth, Gender, Street, City, State, PinCode, Land_Size } = req.body;
    const sql = 'INSERT INTO Farmer_Details (First_Name, Last_Name, Email_ID, Date_of_Birth, Gender, Street, City, State, PinCode, Land_Size) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
    db.query(sql, [First_Name, Last_Name, Email_ID, Date_of_Birth, Gender, Street, City, State, PinCode, Land_Size], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Farmer added!', id: result.insertId });
    });
});

// Get farmer by ID
app.get('/farmers/:id', (req, res) => {
    const sql = 'SELECT * FROM Farmer_Details WHERE Farmer_ID = ?';
    db.query(sql, [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results[0] || {});
    });
});

// Update farmer details
app.put('/farmers/:id', (req, res) => {
    const { First_Name, Last_Name, Email_ID, Date_of_Birth, Gender, Street, City, State, PinCode, Land_Size } = req.body;
    const sql = `UPDATE Farmer_Details SET First_Name=?, Last_Name=?, Email_ID=?, Date_of_Birth=?, Gender=?, Street=?, City=?, State=?, PinCode=?, Land_Size=? WHERE Farmer_ID=?`;
    db.query(sql, [First_Name, Last_Name, Email_ID, Date_of_Birth, Gender, Street, City, State, PinCode, Land_Size, req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Farmer updated!' });
    });
});

// Delete farmer
app.delete('/farmers/:id', (req, res) => {
    const sql = 'DELETE FROM Farmer_Details WHERE Farmer_ID=?';
    db.query(sql, [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Farmer deleted!' });
    });
});

// GET farmers by state
app.get('/farmers/state/:state', (req, res) => {
    const sql = 'SELECT * FROM Farmer_Details WHERE State = ?';
    db.query(sql, [req.params.state], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// ==========================================
// FARMER PHONE DETAILS ROUTES
// ==========================================

// Get all phone numbers of a farmer
app.get('/farmers/:id/phones', (req, res) => {
    const sql = 'SELECT Phone_Number FROM Farmer_PhoneNumbers WHERE Farmer_ID=?';
    db.query(sql, [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Add phone number
app.post('/farmers/:id/phones', (req, res) => {
    const { Phone_Number } = req.body;
    const sql = 'INSERT INTO Farmer_PhoneNumbers(Farmer_ID, Phone_Number) VALUES(?, ?)';
    db.query(sql, [req.params.id, Phone_Number], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Phone number added!' });
    });
});

// DELETE phone number
app.delete('/farmers/:id/phones/:phone', (req, res) => {
    const sql = 'DELETE FROM Farmer_PhoneNumbers WHERE Farmer_ID=? AND Phone_Number=?';
    db.query(sql, [req.params.id, req.params.phone], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Phone number not found' });
        res.json({ message: 'Phone number deleted successfully!' });
    });
});

// ==========================================
// BANK DETAILS ROUTES
// ==========================================

// GET all bank details
app.get('/banks', (req, res) => {
    const sql = 'SELECT * FROM Bank_Details';
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// GET bank details for a specific farmer
app.get('/farmers/:id/bank', (req, res) => {
    const sql = 'SELECT * FROM Bank_Details WHERE Farmer_ID=?';
    db.query(sql, [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ message: 'Bank details not found' });
        res.json(results[0]);
    });
});

// POST add bank account
app.post('/banks', (req, res) => {
    const { Farmer_ID, First_Name, Last_Name, Bank_Name, Account_Type, Branch, IFSC, Account_Number } = req.body;
    const sql = 'INSERT INTO Bank_Details(Farmer_ID, First_Name, Last_Name, Bank_Name, Account_Type, Branch, IFSC, Account_Number) VALUES(?, ?, ?, ?, ?, ?, ?, ?)';
    db.query(sql, [Farmer_ID, First_Name, Last_Name, Bank_Name, Account_Type, Branch, IFSC, Account_Number], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Bank account added successfully!', id: result.insertId });
    });
});

// PUT update bank details 
app.put('/banks/:id', (req, res) => {
    const { Bank_Name, Account_Type, Branch, IFSC, Account_Number } = req.body;
    const sql = 'UPDATE Bank_Details SET Bank_Name=?, Account_Type=?, Branch=?, IFSC=?, Account_Number=? WHERE Bank_ID=?';
    db.query(sql, [Bank_Name, Account_Type, Branch, IFSC, Account_Number, req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Bank details not found' });
        res.json({ message: 'Bank details updated successfully!' });
    });
});

// DELETE bank details
app.delete('/banks/:id', (req, res) => {
    const sql = 'DELETE FROM Bank_Details WHERE Bank_ID=?';
    db.query(sql, [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Bank details not found' });
        res.json({ message: 'Bank details deleted successfully!' });
    });
});

// ==========================================
// CROP DETAILS ROUTES
// ==========================================

// GET all crops
app.get('/crops', (req, res) => {
    const sql = 'SELECT * FROM Crop_Details';
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// GET crops for a specific farmer
app.get('/farmers/:id/crops', (req, res) => {
    const sql = 'SELECT * FROM Crop_Details WHERE Farmer_ID=?';
    db.query(sql, [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// GET crops by type (Rabi, Kharif, Zaid)
app.get('/crops/type/:type', (req, res) => {
    const sql = 'SELECT * FROM Crop_Details WHERE Type=?';
    db.query(sql, [req.params.type], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// POST add crop
app.post('/crops', (req, res) => {
    const { Crop_Name, Farmer_ID, Harvest_Start, Harvest_End, Fertilizers_Used, Type } = req.body;
    const sql = 'INSERT INTO Crop_Details(Crop_Name, Farmer_ID, Harvest_Start, Harvest_End, Fertilizers_Used, Type) VALUES(?, ?, ?, ?, ?, ?)';
    db.query(sql, [Crop_Name, Farmer_ID, Harvest_Start, Harvest_End, Fertilizers_Used, Type], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Crop added successfully!', id: result.insertId });
    });
});

// PUT update crop
app.put('/crops/:id', (req, res) => {
    const { Crop_Name, Harvest_Start, Harvest_End, Fertilizers_Used, Type } = req.body;
    const sql = 'UPDATE Crop_Details SET Crop_Name=?, Harvest_Start=?, Harvest_End=?, Fertilizers_Used=?, Type=? WHERE Crop_ID=?';
    db.query(sql, [Crop_Name, Harvest_Start, Harvest_End, Fertilizers_Used, Type, req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Crop not found' });
        res.json({ message: 'Crop updated successfully!' });
    });
});

// DELETE crop
app.delete('/crops/:id', (req, res) => {
    const sql = 'DELETE FROM Crop_Details WHERE Crop_ID=?';
    db.query(sql, [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Crop not found' });
        res.json({ message: 'Crop deleted successfully!' });
    });
});

// ==========================================
// GOVERNMENT POLICIES ROUTES
// ==========================================

// GET all government policies
app.get('/policies', (req, res) => {
    const sql = 'SELECT * FROM Gov_Policies';
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// GET policies for a specific farmer
app.get('/farmers/:id/policies', (req, res) => {
    const sql = 'SELECT * FROM Gov_Policies WHERE Farmer_ID=?';
    db.query(sql, [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// GET policies by scheme name
app.get('/policies/scheme/:scheme', (req, res) => {
    const sql = 'SELECT * FROM Gov_Policies WHERE Scheme_Name LIKE ?';
    db.query(sql, [`%${req.params.scheme}%`], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// POST add government policy
app.post('/policies', (req, res) => {
    const { Farmer_ID, Scheme_Name, Amount_Granted, Eligibility, Aadhar_Number, PAN_Number, Ration_Card } = req.body;
    const sql = 'INSERT INTO Gov_Policies(Farmer_ID, Scheme_Name, Amount_Granted, Eligibility, Aadhar_Number, PAN_Number, Ration_Card) VALUES(?, ?, ?, ?, ?, ?, ?)';
    db.query(sql, [Farmer_ID, Scheme_Name, Amount_Granted, Eligibility, Aadhar_Number, PAN_Number, Ration_Card], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Policy added successfully!', id: result.insertId });
    });
});

// PUT update policy
app.put('/policies/:id', (req, res) => {
    const { Scheme_Name, Amount_Granted, Eligibility } = req.body;
    const sql = 'UPDATE Gov_Policies SET Scheme_Name=?, Amount_Granted=?, Eligibility=? WHERE Gov_ID=?';
    db.query(sql, [Scheme_Name, Amount_Granted, Eligibility, req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Policy not found' });
        res.json({ message: 'Policy updated successfully!' });
    });
});

// DELETE policy
app.delete('/policies/:id', (req, res) => {
    const sql = 'DELETE FROM Gov_Policies WHERE Gov_ID=?';
    db.query(sql, [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Policy not found' });
        res.json({ message: 'Policy deleted successfully!' });
    });
});

// ==========================================
// TAX DETAILS ROUTES
// ==========================================

// GET all tax details
app.get('/taxes', (req, res) => {
    const sql = 'SELECT * FROM Tax_Details';
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// GET tax details for a specific farmer
app.get('/farmers/:id/taxes', (req, res) => {
    const sql = 'SELECT * FROM Tax_Details WHERE Farmer_ID=?';
    db.query(sql, [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// GET unpaid taxes
app.get('/taxes/unpaid', (req, res) => {
    const sql = 'SELECT * FROM Tax_Details WHERE Current_Status="Unpaid"';
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// POST add tax record
app.post('/taxes', (req, res) => {
    const { Farmer_ID, Current_Status, Tax_Type, Tax_Period, Tax_Amount } = req.body;
    const sql = 'INSERT INTO Tax_Details(Farmer_ID, Current_Status, Tax_Type, Tax_Period, Tax_Amount) VALUES(?, ?, ?, ?, ?)';
    db.query(sql, [Farmer_ID, Current_Status, Tax_Type, Tax_Period, Tax_Amount], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Tax record added successfully!', id: result.insertId });
    });
});

// PUT update tax status
app.put('/taxes/:id', (req, res) => {
    const { Current_Status, Tax_Amount } = req.body;
    const sql = 'UPDATE Tax_Details SET Current_Status=?, Tax_Amount=? WHERE Tax_ID=?';
    db.query(sql, [Current_Status, Tax_Amount, req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Tax record not found' });
        res.json({ message: 'Tax record updated successfully!' });
    });
});

// DELETE tax record
app.delete('/taxes/:id', (req, res) => {
    const sql = 'DELETE FROM Tax_Details WHERE Tax_ID=?';
    db.query(sql, [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Tax record not found' });
        res.json({ message: 'Tax record deleted successfully!' });
    });
});

// ==========================================
// COMBINED/COMPLEX QUERIES
// ==========================================

// GET complete farmer profile (with all related data)
app.get('/farmers/:id/complete', (req, res) => {
    const sql = `
        SELECT 
            f.*, 
            b.Bank_Name, b.Account_Type, b.IFSC, b.Account_Number,
            c.Crop_Name, c.Type AS Crop_Type, c.Harvest_Start, c.Harvest_End,
            g.Scheme_Name, g.Amount_Granted,
            t.Tax_Type, t.Tax_Amount, t.Current_Status AS Tax_Status
        FROM Farmer_Details f
        LEFT JOIN Bank_Details b ON f.Farmer_ID = b.Farmer_ID
        LEFT JOIN Crop_Details c ON f.Farmer_ID = c.Farmer_ID
        LEFT JOIN Gov_Policies g ON f.Farmer_ID = g.Farmer_ID
        LEFT JOIN Tax_Details t ON f.Farmer_ID = t.Farmer_ID
        WHERE f.Farmer_ID = ?
    `;
    db.query(sql, [req.params.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// GET farmers with unpaid taxes
app.get('/reports/unpaid-taxes', (req, res) => {
    const sql = `
        SELECT f.Farmer_ID, f.First_Name, f.Last_Name, f.Email_ID, t.Tax_Amount, t.Tax_Type, t.Tax_Period
        FROM Farmer_Details f
        JOIN Tax_Details t ON f.Farmer_ID = t.Farmer_ID
        WHERE t.Current_Status = 'Unpaid'
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// GET statistics by state
app.get('/reports/statistics/state', (req, res) => {
    const sql = `
        SELECT 
            State, 
            COUNT(*) AS Total_Farmers,
            AVG(Land_Size) AS Avg_Land_Size,
            SUM(Land_Size) AS Total_Land
        FROM Farmer_Details
        GROUP BY State
        ORDER BY Total_Farmers DESC
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// GET crop statistics
app.get('/reports/statistics/crops', (req, res) => {
    const sql = `
        SELECT 
            Type, 
            COUNT(*) AS Total_Crops,
            GROUP_CONCAT(DISTINCT Crop_Name) AS Crop_Names
        FROM Crop_Details
        GROUP BY Type
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// GET bank-wise farmer count
app.get('/reports/statistics/banks', (req, res) => {
    const sql = `
        SELECT 
            Bank_Name, 
            COUNT(Farmer_ID) AS Total_Farmers,
            Account_Type
        FROM Bank_Details
        GROUP BY Bank_Name, Account_Type
        ORDER BY Total_Farmers DESC
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// Root route
app.get("/", (req, res) => {
    res.json({ 
        message: "Welcome to the Farmer Bank API",
        endpoints: {
            farmers: "/farmers",
            banks: "/banks",
            crops: "/crops",
            policies: "/policies",
            taxes: "/taxes",
            reports: "/reports"
        }
    });
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
