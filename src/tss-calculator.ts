/**
 * TSS Calculator - Railway Version
 * 
 * This file contains the core TSS calculation logic optimized for Railway deployment.
 * It's a clean, self-contained version of the TSS calculator without external dependencies.
 */

// TSS calculation data (embedded to avoid external dependencies)
export const TSS_DATA = {
  "Zones": {
    "Running": {
      "Z1": 0.55,
      "Z2": 0.655,
      "Z3": 0.83,
      "Z4": 0.92,
      "Z5": 1.09
    },
    "Cycling": {
      "Z1": 0.55,
      "Z2": 0.655,
      "Z3": 0.83,
      "Z4": 0.92,
      "Z5": 1.09,
      "Fza": 0.88,
      "PC": 0.83,
      "SST": 0.92,
      "AC": 1.09,
      "NP": 1.09
    },
    "Swimming": {
      "F": 0.75,
      "R": 0.6,
      "U": 0.8,
      "V": 0.9
    },
    "Strength": {}
  },
  "Formulas": {
    "Swimming": "(zone³ × 100 × ((distance / 500) × 10)) / 60",
    "Cycling": "(zone² × 100 × variable) / 60",
    "Running": "(zone² × 112 × variable) / 60",
    "Strength": "(time / 60) × 65"
  }
};

// Discipline mapping
const DISCIPLINE_MAP = {
  'S': 'Swimming',
  'B': 'Cycling',
  'R': 'Running',
  'F': 'Strength',
  'BR': 'Brick'
};

export interface TSSResult {
  success: boolean;
  tss?: number;
  error?: string;
}

export interface WorkoutTSSResult extends TSSResult {
  totalDuration?: number;
  breakdown?: Array<{
    description: string;
    duration: number;
    zone: string;
    tss: number;
    repetitions?: number;
  }>;
}

/**
 * Calculate TSS from a session code
 */
export function calculateTSSFromSessionCode(sessionCode: string): TSSResult {
  try {
    const cleanCode = sessionCode.trim();
    
    if (cleanCode.startsWith('BR.')) {
      return calculateBrickTSS(cleanCode);
    }
    
    return calculateStandardSessionTSS(cleanCode);
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

/**
 * Calculate TSS for Brick sessions
 */
function calculateBrickTSS(sessionCode: string): TSSResult {
  const match = sessionCode.match(/^BR\.\((\d+)\+(\d+)\)([mk])\.([A-Za-z0-9]+)$/);
  if (!match) {
    throw new Error('Invalid BR session code format');
  }

  const [, cyclingValue, runningValue, unit, zone] = match;
  
  if (!TSS_DATA.Zones.Cycling[zone as keyof typeof TSS_DATA.Zones.Cycling] || 
      !TSS_DATA.Zones.Running[zone as keyof typeof TSS_DATA.Zones.Running]) {
    throw new Error(`Unknown zone for Brick session: ${zone}`);
  }

  const cyclingZoneValue = TSS_DATA.Zones.Cycling[zone as keyof typeof TSS_DATA.Zones.Cycling];
  const runningZoneValue = TSS_DATA.Zones.Running[zone as keyof typeof TSS_DATA.Zones.Running];

  let cyclingTSS: number, runningTSS: number;

  if (unit === 'k') {
    const cyclingVar = parseInt(cyclingValue) * 2;
    const runningVar = parseInt(runningValue) * 5;
    cyclingTSS = (cyclingZoneValue ** 2 * 100 * cyclingVar) / 60;
    runningTSS = (runningZoneValue ** 2 * 112 * runningVar) / 60;
  } else if (unit === 'm') {
    const cyclingVar = parseInt(cyclingValue);
    const runningVar = parseInt(runningValue);
    cyclingTSS = (cyclingZoneValue ** 2 * 100 * cyclingVar) / 60;
    runningTSS = (runningZoneValue ** 2 * 112 * runningVar) / 60;
  } else {
    throw new Error('Invalid unit in BR session code');
  }

  return {
    success: true,
    tss: Math.round((cyclingTSS + runningTSS) * 100) / 100
  };
}

/**
 * Calculate TSS for standard session codes
 */
function calculateStandardSessionTSS(sessionCode: string): TSSResult {
  const match = sessionCode.match(/^([A-Z])\.([\d+km]+)\.([A-Za-z0-9]+)$/);
  if (!match) {
    throw new Error('Invalid session code format');
  }

  const [, activity, variable, zoneOrFocus] = match;
  if (!DISCIPLINE_MAP[activity as keyof typeof DISCIPLINE_MAP]) {
    throw new Error(`Unknown activity type: ${activity}`);
  }

  const discipline = DISCIPLINE_MAP[activity as keyof typeof DISCIPLINE_MAP];

  if (discipline === 'Swimming' || discipline === 'Cycling' || discipline === 'Running') {
    if (!TSS_DATA.Zones[discipline][zoneOrFocus as keyof typeof TSS_DATA.Zones[typeof discipline]]) {
      throw new Error(`Unknown zone for ${discipline}: ${zoneOrFocus}`);
    }

    const zoneValue = TSS_DATA.Zones[discipline][zoneOrFocus as keyof typeof TSS_DATA.Zones[typeof discipline]];
    let variableValue: number;

    if (discipline === 'Swimming') {
      variableValue = parseInt(variable);
    } else if (variable.includes('m')) {
      variableValue = parseInt(variable.replace('m', ''));
    } else if (variable.includes('k')) {
      if (discipline === 'Cycling') {
        variableValue = parseInt(variable.replace('k', '')) * 2;
      } else if (discipline === 'Running') {
        variableValue = parseInt(variable.replace('k', '')) * 5;
      } else {
        variableValue = parseInt(variable.replace('k', ''));
      }
    } else {
      throw new Error('Variable must include "m" for minutes or "k" for kilometers');
    }

    let tss: number;
    if (discipline === 'Swimming') {
      tss = (zoneValue ** 3 * 100 * ((variableValue / 500) * 10)) / 60;
    } else if (discipline === 'Cycling') {
      tss = (zoneValue ** 2 * 100 * variableValue) / 60;
    } else { // Running
      tss = (zoneValue ** 2 * 112 * variableValue) / 60;
    }

    return {
      success: true,
      tss: Math.round(tss * 100) / 100
    };
  } else if (discipline === 'Strength') {
    const variableValue = parseInt(variable.replace('m', ''));
    const tss = (variableValue / 60) * 65;
    return {
      success: true,
      tss: Math.round(tss * 100) / 100
    };
  } else {
    throw new Error(`Unsupported discipline: ${discipline}`);
  }
}

/**
 * Calculate TSS from a workout description
 */
export function calculateTSSFromWorkout(
  workoutText: string, 
  discipline: 'Running' | 'Cycling' | 'Swimming' | 'Strength' = 'Running'
): WorkoutTSSResult {
  try {
    const lines = workoutText.split('\n').map(line => line.trim()).filter(line => line);
    const breakdown: Array<{
      description: string;
      duration: number;
      zone: string;
      tss: number;
      repetitions?: number;
    }> = [];
    let totalTSS = 0;
    let totalDuration = 0;

    for (const line of lines) {
      if (!line || line.startsWith('#')) continue;

      // Handle repetition pattern (e.g., "5x: 3min @ Z4, 2min @ Z1")
      const repetitionMatch = line.match(/^(\d+)x\s*:\s*(.+)$/i);
      if (repetitionMatch) {
        const repetitions = parseInt(repetitionMatch[1]);
        const repetitionLines = repetitionMatch[2].split(',').map(l => l.trim());
        
        for (let i = 0; i < repetitions; i++) {
          for (const repLine of repetitionLines) {
            const lineResult = parseWorkoutLine(repLine, discipline);
            if (lineResult) {
              const tss = calculateLineTSS(lineResult);
              breakdown.push({
                description: `Set ${i + 1}/${repetitions}: ${lineResult.duration}${lineResult.unit} @ ${lineResult.zone}`,
                duration: lineResult.duration,
                zone: lineResult.zone,
                tss,
                repetitions
              });
              totalTSS += tss;
              totalDuration += lineResult.duration;
            }
          }
        }
        continue;
      }

      // Handle regular lines
      const lineResult = parseWorkoutLine(line, discipline);
      if (lineResult) {
        const tss = calculateLineTSS(lineResult);
        breakdown.push({
          description: `${lineResult.duration}${lineResult.unit} @ ${lineResult.zone}`,
          duration: lineResult.duration,
          zone: lineResult.zone,
          tss
        });
        totalTSS += tss;
        totalDuration += lineResult.duration;
      }
    }

    return {
      success: true,
      tss: Math.round(totalTSS * 100) / 100,
      totalDuration,
      breakdown
    };
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

interface ParsedWorkoutLine {
  duration: number;
  unit: string;
  zone: string;
  discipline: string;
}

/**
 * Parse a single workout line
 */
function parseWorkoutLine(line: string, defaultDiscipline: string): ParsedWorkoutLine | null {
  // Remove common prefixes and clean the line
  const cleanLine = line.replace(
    /^(Calentamiento|Serie Principal|Vuelta a la Calma|Warm-up|Main Set|Cool-down):?\s*/i,
    ''
  ).trim();

  // Skip empty lines or lines that don't contain workout data
  if (!cleanLine || !/\d+.*@/.test(cleanLine)) {
    return null;
  }

  // Parse time/distance and zone
  const match = cleanLine.match(/^(\d+)(min|k|m)?\s*@\s*([A-Za-z0-9]+)$/i);
  if (!match) {
    return null;
  }

  const [, duration, unit, zone] = match;
  const durationValue = parseInt(duration);

  let discipline = defaultDiscipline;

  if (unit === 'm' && durationValue > 100) {
    discipline = 'Swimming';
  } else if (unit === 'k') {
    discipline = defaultDiscipline;
  } else if (unit === 'min' || !unit) {
    discipline = defaultDiscipline;
  } else {
    discipline = defaultDiscipline;
  }

  return {
    duration: durationValue,
    unit: unit || 'min',
    zone,
    discipline
  };
}

/**
 * Calculate TSS for a single workout line
 */
function calculateLineTSS(line: ParsedWorkoutLine): number {
  if (!TSS_DATA.Zones[line.discipline as keyof typeof TSS_DATA.Zones]) {
    throw new Error(`Unknown discipline: ${line.discipline}`);
  }

  const zones = TSS_DATA.Zones[line.discipline as keyof typeof TSS_DATA.Zones];
  if (!zones[line.zone as keyof typeof zones]) {
    throw new Error(`Unknown zone '${line.zone}' for ${line.discipline}`);
  }

  const zoneValue = zones[line.zone as keyof typeof zones];
  let variableValue: number;

  // Convert duration to appropriate units
  if (line.discipline === 'Swimming') {
    variableValue = line.duration; // Always meters
  } else if (line.unit === 'k') {
    if (line.discipline === 'Cycling') {
      variableValue = line.duration * 2;
    } else if (line.discipline === 'Running') {
      variableValue = line.duration * 5;
    } else {
      variableValue = line.duration;
    }
  } else {
    variableValue = line.duration; // Minutes
  }

  // Apply formula
  let tss: number;
  if (line.discipline === 'Swimming') {
    tss = (zoneValue ** 3 * 100 * ((variableValue / 500) * 10)) / 60;
  } else if (line.discipline === 'Cycling') {
    tss = (zoneValue ** 2 * 100 * variableValue) / 60;
  } else if (line.discipline === 'Running') {
    tss = (zoneValue ** 2 * 112 * variableValue) / 60;
  } else if (line.discipline === 'Strength') {
    tss = (variableValue / 60) * 65;
  } else {
    throw new Error(`Unsupported discipline: ${line.discipline}`);
  }

  return tss;
}

/**
 * Get available zones for a discipline
 */
export function getAvailableZones(discipline: keyof typeof TSS_DATA.Zones): Record<string, number> {
  return TSS_DATA.Zones[discipline] || {};
}

/**
 * Validate session code format
 */
export function validateSessionCode(sessionCode: string): { valid: boolean; error?: string } {
  try {
    const result = calculateTSSFromSessionCode(sessionCode);
    return { valid: result.success, error: result.error };
  } catch (error) {
    return { 
      valid: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}