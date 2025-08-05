/**
 * Railway TSS Calculator API Server
 * 
 * Express.js server that provides REST API endpoints for TSS calculations.
 * Optimized for Railway deployment with proper error handling and CORS support.
 */

import express from 'express';
import cors from 'cors';
import { 
  calculateTSSFromSessionCode, 
  calculateTSSFromWorkout, 
  getAvailableZones, 
  validateSessionCode,
  TSS_DATA 
} from './tss-calculator';

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'TSS Calculator API',
    version: '1.0.0',
    status: 'healthy',
    endpoints: {
      'POST /api/tss/session-code': 'Calculate TSS from session code',
      'POST /api/tss/workout': 'Calculate TSS from workout description',
      'GET /api/zones/:discipline': 'Get available zones for discipline',
      'POST /api/validate/session-code': 'Validate session code format',
      'GET /api/info': 'Get API information and examples'
    }
  });
});

// Calculate TSS from session code
app.post('/api/tss/session-code', (req, res) => {
  try {
    const { sessionCode } = req.body;
    
    if (!sessionCode) {
      return res.status(400).json({
        success: false,
        error: 'sessionCode is required'
      });
    }

    const result = calculateTSSFromSessionCode(sessionCode);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error'
    });
  }
});

// Calculate TSS from workout description
app.post('/api/tss/workout', (req, res) => {
  try {
    const { workoutText, discipline = 'Running' } = req.body;
    
    if (!workoutText) {
      return res.status(400).json({
        success: false,
        error: 'workoutText is required'
      });
    }

    if (!['Running', 'Cycling', 'Swimming', 'Strength'].includes(discipline)) {
      return res.status(400).json({
        success: false,
        error: 'discipline must be one of: Running, Cycling, Swimming, Strength'
      });
    }

    const result = calculateTSSFromWorkout(workoutText, discipline);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error'
    });
  }
});

// Get available zones for a discipline
app.get('/api/zones/:discipline', (req, res) => {
  try {
    const { discipline } = req.params;
    
    if (!['Running', 'Cycling', 'Swimming', 'Strength'].includes(discipline)) {
      return res.status(400).json({
        success: false,
        error: 'discipline must be one of: Running, Cycling, Swimming, Strength'
      });
    }

    const zones = getAvailableZones(discipline as keyof typeof TSS_DATA.Zones);
    res.json({
      success: true,
      discipline,
      zones
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error'
    });
  }
});

// Validate session code
app.post('/api/validate/session-code', (req, res) => {
  try {
    const { sessionCode } = req.body;
    
    if (!sessionCode) {
      return res.status(400).json({
        success: false,
        error: 'sessionCode is required'
      });
    }

    const result = validateSessionCode(sessionCode);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error'
    });
  }
});

// Get API information and examples
app.get('/api/info', (req, res) => {
  res.json({
    name: 'TSS Calculator API',
    version: '1.0.0',
    description: 'Calculate Training Stress Score (TSS) from session codes or workout descriptions',
    supportedDisciplines: ['Running', 'Cycling', 'Swimming', 'Strength'],
    sessionCodeFormat: 'Discipline.Duration.Zone (e.g., R.50m.Z2)',
    workoutLineFormat: 'Duration @ Zone (e.g., 30min @ Z3)',
    examples: {
      sessionCodes: [
        'R.50m.Z2',
        'B.90m.SST',
        'S.1500.U',
        'F.60m.core',
        'BR.(30+5)k.Z3'
      ],
      workoutDescriptions: [
        '10min @ Z1\\n40min @ Z4\\n5min @ Z3',
        'Calentamiento\\n   5min @ Z1\\n   5min @ Z2\\nSerie Principal\\n   5x: 3min @ Z4, 2min @ Z1\\n   10min @ Z2\\nVuelta a la calma\\n   5min @ Z1'
      ]
    },
    zones: TSS_DATA.Zones,
    formulas: TSS_DATA.Formulas
  });
});

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Something went wrong!'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

app.listen(port, () => {
  console.log(`🚀 TSS Calculator API running on port ${port}`);
  console.log(`📖 API Documentation: http://localhost:${port}/api/info`);
});