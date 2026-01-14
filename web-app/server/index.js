const express = require('express');
const cors = require('cors');
const dbModule = require('./db');
const PDFDocument = require('pdfkit');

const app = express();
const PORT = 5000;
const GLOBAL_TICKET_LIMIT = 50;

app.use(cors());
app.use(express.json());

// Initialize Database
const db = dbModule.initialize();

// --- Auth Routes ---

// Login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.get("SELECT * FROM Users WHERE Username = ? AND Password = ?", [username, password], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (row) {
            res.json({ message: "Login successful", user: { id: row.Id, username: row.Username, email: row.Email } });
        } else {
            res.status(401).json({ message: "Invalid credentials" });
        }
    });
});

// Register
app.post('/api/register', (req, res) => {
    const { username, password, email } = req.body;
    console.log("Registration attempt:", { username, email });

    if (!username || !password || !email) {
        console.log("Registration failed: Missing fields");
        return res.status(400).json({ message: "All fields required" });
    }

    const stmt = db.prepare("INSERT INTO Users (Username, Password, Email) VALUES (?, ?, ?)");
    stmt.run([username, password, email], function (err) {
        if (err) {
            console.error("Registration DB error:", err.message);
            if (err.message.includes("UNIQUE")) {
                return res.status(409).json({ message: "Username already exists" });
            }
            return res.status(500).json({ error: err.message });
        }
        console.log("User registered successfully:", username);
        res.status(201).json({ message: "User registered" });
    });
    stmt.finalize();
});

// --- Ticket Routes ---

// Get Ticket Stats
app.get('/api/tickets/stats', (req, res) => {
    db.get("SELECT COUNT(*) as count FROM Tickets", (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({
            sold: row.count,
            limit: GLOBAL_TICKET_LIMIT,
            remaining: GLOBAL_TICKET_LIMIT - row.count
        });
    });
});

// Buy Ticket & Generate PDF
app.post('/api/tickets', (req, res) => {
    const { name, age, email, event, ticketType, quantity } = req.body;
    const qty = parseInt(quantity) || 1;

    // Check limits
    db.get("SELECT COUNT(*) as count FROM Tickets", (err, row) => {
        if (err) return res.status(500).json({ error: err.message });

        if (row.count + qty > GLOBAL_TICKET_LIMIT) {
            return res.status(400).json({ message: `Only ${GLOBAL_TICKET_LIMIT - row.count} tickets remaining.` });
        }

        // Insert Tickets
        const stmt = db.prepare("INSERT INTO Tickets (Name, Age, Email, Event, TicketType) VALUES (?, ?, ?, ?, ?)");

        // We will generate the LAST ticket's PDF as a return (simplification for web download)
        // In a real app, maybe return a zip or list of IDs.
        // For this port, let's process them and return success, 
        // and offer a separate endpoint or just return the ID of the last one to download.

        let processed = 0;
        let lastId = 0;

        const finalizeTicket = () => {
            if (processed === qty) {
                res.json({ message: "Tickets purchased", count: qty, lastTicketId: lastId });
            }
        };

        db.serialize(() => {
            for (let i = 0; i < qty; i++) {
                stmt.run([name, age, email, event, ticketType], function (err) {
                    if (err) console.error(err);
                    lastId = this.lastID;
                    processed++;
                    finalizeTicket();
                });
            }
        });
        stmt.finalize();
    });
});

// Download Ticket PDF
app.get('/api/tickets/:id/pdf', (req, res) => {
    const ticketId = req.params.id;
    db.get("SELECT * FROM Tickets WHERE Id = ?", [ticketId], (err, row) => {
        if (err) return res.status(500).send("Error");
        if (!row) return res.status(404).send("Ticket not found");

        const doc = new PDFDocument();
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Ticket_${ticketId}_${row.Name}.pdf`);

        doc.pipe(res);

        // Styling based on Form1.cs logic
        doc.font('Helvetica-Bold').fontSize(20).text('EVENT TICKET', { align: 'center' });
        doc.moveDown();
        doc.font('Helvetica').fontSize(12);

        let y = 100;
        const addLine = (text) => {
            doc.text(text, 40, y);
            y += 25;
        };

        addLine(`Ticket #: ${row.Id}`);
        addLine(`Username: ${row.Name}`);
        addLine(`Age: ${row.Age}`);
        addLine(`Email: ${row.Email}`);
        addLine(`Event: ${row.Event}`);
        addLine(`Ticket Type: ${row.TicketType}`);

        doc.end();
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
