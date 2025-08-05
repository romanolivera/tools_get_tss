# TSS Calculator API - Railway Deployment

A RESTful API for calculating Training Stress Score (TSS) from session codes and workout descriptions, optimized for Railway deployment.

## 🚀 Quick Start

### Railway Deployment

1. **Connect to Railway:**
   ```bash
   railway login
   railway init
   railway up
   ```

2. **Your API will be available at:** `https://your-app.railway.app`

### Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run in development mode:**
   ```bash
   npm run dev
   ```

3. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

## 📖 API Documentation

### Base URL
- **Production:** `https://your-app.railway.app`
- **Local:** `http://localhost:3000`

### Endpoints

#### Health Check
```http
GET /
```

#### Calculate TSS from Session Code
```http
POST /api/tss/session-code
Content-Type: application/json

{
  "sessionCode": "R.50m.Z2"
}
```

**Response:**
```json
{
  "success": true,
  "tss": 40.04
}
```

#### Calculate TSS from Workout Description
```http
POST /api/tss/workout
Content-Type: application/json

{
  "workoutText": "10min @ Z1\n40min @ Z4\n5min @ Z3",
  "discipline": "Running"
}
```

**Response:**
```json
{
  "success": true,
  "tss": 85.67,
  "totalDuration": 55,
  "breakdown": [
    {
      "description": "10min @ Z1",
      "duration": 10,
      "zone": "Z1",
      "tss": 5.64
    },
    {
      "description": "40min @ Z4",
      "duration": 40,
      "zone": "Z4",
      "tss": 74.69
    },
    {
      "description": "5min @ Z3",
      "duration": 5,
      "zone": "Z3",
      "tss": 5.34
    }
  ]
}
```

#### Get Available Zones
```http
GET /api/zones/{discipline}
```

Where `{discipline}` is one of: `Running`, `Cycling`, `Swimming`, `Strength`

**Response:**
```json
{
  "success": true,
  "discipline": "Running",
  "zones": {
    "Z1": 0.55,
    "Z2": 0.655,
    "Z3": 0.83,
    "Z4": 0.92,
    "Z5": 1.09
  }
}
```

#### Validate Session Code
```http
POST /api/validate/session-code
Content-Type: application/json

{
  "sessionCode": "R.50m.Z2"
}
```

#### Get API Information
```http
GET /api/info
```

## 🏃‍♂️ Supported Disciplines

### Running
- **Zones:** Z1, Z2, Z3, Z4, Z5
- **Units:** minutes (m), kilometers (k)
- **Formula:** `(zone² × 112 × variable) / 60`

### Cycling
- **Zones:** Z1, Z2, Z3, Z4, Z5, SST, AC, PC, Fza, NP
- **Units:** minutes (m), kilometers (k)
- **Formula:** `(zone² × 100 × variable) / 60`

### Swimming
- **Zones:** F, R, U, V
- **Units:** meters (no suffix)
- **Formula:** `(zone³ × 100 × ((distance / 500) × 10)) / 60`

### Strength
- **Zones:** any focus (core, upper, lower, etc.)
- **Units:** minutes (m)
- **Formula:** `(time / 60) × 65`

## 📝 Session Code Format

`Discipline.Duration.Zone`

### Examples:
- `R.50m.Z2` - Running, 50 minutes, Zone 2
- `B.90m.SST` - Cycling, 90 minutes, Sweet Spot
- `S.1500.U` - Swimming, 1500 meters, Threshold
- `F.60m.core` - Strength, 60 minutes, core focus
- `BR.(30+5)k.Z3` - Brick session, 30k cycling + 5k running, Zone 3

## 🏋️‍♀️ Workout Description Format

Each line: `Duration @ Zone`

### Examples:
```
10min @ Z1
40min @ Z4
5min @ Z3
```

### Complex workouts with repetitions:
```
Calentamiento
   5min @ Z1
   5min @ Z2
Serie Principal
   5x: 3min @ Z4, 2min @ Z1
   10min @ Z2
Vuelta a la calma
   5min @ Z1
```

## 🛠️ Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": "Error description"
}
```

Common HTTP status codes:
- `200` - Success
- `400` - Bad Request (invalid input)
- `404` - Not Found
- `500` - Internal Server Error

## 🔧 Environment Variables

- `PORT` - Server port (default: 3000, automatically set by Railway)

## 📦 Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **CORS** - Cross-origin support

## 🤝 Contributing

This API is part of the EVEN training platform by Ro. For questions or support, please contact the development team.

## 📄 License

MIT License - see LICENSE file for details.