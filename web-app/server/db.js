const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbFile = path.resolve(__dirname, 'tickets.db');

function getConnection() {
    const exists = fs.existsSync(dbFile);
    if (!exists) {
        fs.closeSync(fs.openSync(dbFile, 'w'));
    }
    const db = new sqlite3.Database(dbFile);
    return db;
}

function initialize() {
    const db = getConnection();
    
    db.serialize(() => {
        // Users Table
        db.run(`CREATE TABLE IF NOT EXISTS Users (
            Id INTEGER PRIMARY KEY AUTOINCREMENT,
            Username TEXT UNIQUE NOT NULL,
            Password TEXT NOT NULL,
            Email TEXT
        )`);

        // Tickets Table
        db.run(`CREATE TABLE IF NOT EXISTS Tickets (
            Id INTEGER PRIMARY KEY AUTOINCREMENT,
            Name TEXT,
            Age INTEGER,
            Email TEXT,
            Event TEXT,
            TicketType TEXT
        )`);
        
        console.log("Database initialized.");
    });
    
    return db;
}

module.exports = {
    getConnection,
    initialize
};
