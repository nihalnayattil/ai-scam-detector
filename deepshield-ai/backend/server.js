import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import analyzeRoutes from './routes/analyzeRoutes.js';

dotenv.config({ path: '../.env' }); // load .env from root

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Connect DB (Optional if no MongoDB yet, but user specified it)
// We wrap it in a try-catch so it won't crash if DB is not set up
connectDB().catch(console.error);

// Routes
app.use('/api/analyze', analyzeRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`DeepShield Backend running on port ${PORT}`);
});
