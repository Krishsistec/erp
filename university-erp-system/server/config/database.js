const mysql = require('mysql2/promise');
require('dotenv').config();

// Database configuration
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'university_erp',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    acquireTimeout: 60000,
    timeout: 60000,
    reconnect: true,
    charset: 'utf8mb4'
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Test database connection
const testConnection = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('✅ Database connected successfully');
        console.log(`📊 Connected to database: ${process.env.DB_NAME}`);
        connection.release();
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        if (error.code === 'ENOTFOUND') {
            console.error('🔍 Database host not found. Check your DB_HOST configuration.');
        } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.error('🔐 Access denied. Check your database credentials.');
        } else if (error.code === 'ER_BAD_DB_ERROR') {
            console.error('🗄️ Database does not exist. Please create the database first.');
        }
        process.exit(1);
    }
};

// Initialize database with schema if needed
const initializeDatabase = async () => {
    try {
        const connection = await pool.getConnection();
        
        // Check if users table exists (basic check for schema initialization)
        const [tables] = await connection.execute(`
            SELECT COUNT(*) as count 
            FROM information_schema.tables 
            WHERE table_schema = ? AND table_name = 'users'
        `, [process.env.DB_NAME]);
        
        if (tables[0].count === 0) {
            console.log('🔄 Database schema not found. Please run the schema.sql file to initialize the database.');
            console.log('📄 Schema file location: database/schema.sql');
        } else {
            console.log('✅ Database schema initialized');
        }
        
        connection.release();
    } catch (error) {
        console.error('❌ Database initialization check failed:', error.message);
    }
};

// Execute query helper function
const executeQuery = async (query, params = []) => {
    try {
        const [results] = await pool.execute(query, params);
        return results;
    } catch (error) {
        console.error('Database query error:', error);
        throw error;
    }
};

// Transaction helper function
const executeTransaction = async (queries) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        
        const results = [];
        for (const { query, params } of queries) {
            const [result] = await connection.execute(query, params || []);
            results.push(result);
        }
        
        await connection.commit();
        return results;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

module.exports = {
    pool,
    testConnection,
    initializeDatabase,
    executeQuery,
    executeTransaction
};