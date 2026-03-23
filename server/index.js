const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const OpenAI = require('openai');
const multer = require('multer');
const { setOpenAIInstance, validateAndCorrectModel, checkGeometricCorrectness } = require('./validation');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, '../client/build')));

// Configure multer for image uploads
const upload = multer({ storage: multer.memoryStorage() });

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Share OpenAI instance with validation module
setOpenAIInstance(openai);

// Ensure generated_models directory exists
const modelsDir = path.join(__dirname, '../generated_models');
if (!fs.existsSync(modelsDir)) {
  fs.mkdirSync(modelsDir, { recursive: true });
}

// STAGE 1: Comprehensive Multi-View Analysis
async function comprehensiveObjectAnalysis(description, referenceImage) {
  console.log('   → Analyzing object from multiple perspectives...');
  
  const messages = [
    {
      role: 'system',
      content: `You are a master CAD engineer conducting a COMPREHENSIVE MULTI-VIEW ANALYSIS for precise 3D modeling.

Your analysis must be EXHAUSTIVE and cover EVERY aspect of the object from ALL angles and perspectives.

REQUIRED ANALYSIS STRUCTURE:

1. FRONT VIEW ANALYSIS:
   - Overall silhouette and outline
   - Vertical proportions and dimensions
   - Visible features, details, and components
   - Symmetry and asymmetry
   - Surface contours and curves

2. SIDE VIEW ANALYSIS:
   - Profile shape and depth
   - Horizontal proportions
   - Protruding elements
   - Recessed areas
   - Thickness variations

3. TOP VIEW ANALYSIS:
   - Footprint and overall shape
   - Width and length ratios
   - Component placement from above
   - Openings and cavities
   - Surface patterns

4. BOTTOM VIEW ANALYSIS:
   - Base structure
   - Support points
   - Mounting features
   - Hidden details

5. DETAILED COMPONENT BREAKDOWN:
   For EACH major component, specify:
   - Exact shape (geometric primitives or complex curves)
   - Precise dimensions (length, width, height, radius, etc.)
   - Position relative to origin (x, y, z coordinates)
   - Rotation angles
   - Connection points to other components
   - Surface finish (smooth, textured, etc.)

6. MICRO-DETAILS INVENTORY:
   List ALL small features:
   - Panel lines and seams (location, depth, width)
   - Fasteners (screws, bolts, rivets - count and positions)
   - Vents and grilles (pattern, spacing, dimensions)
   - Badges, logos, text
   - Handles, knobs, buttons
   - Hinges, joints, connections

7. CURVES AND ORGANIC SHAPES:
   For each curved element:
   - Type of curve (bezier, arc, spline, etc.)
   - Control points or parameters
   - Radius of curvature
   - Transition points (where curves meet straight edges)

8. PROPORTIONAL RELATIONSHIPS:
   - Golden ratio applications
   - Symmetry axes
   - Repeating patterns
   - Scale relationships between components

9. CONSTRUCTION METHODOLOGY:
   For each component, specify:
   - Base operation (extrude, lathe, sweep, loft)
   - Profile shape (2D cross-section)
   - Path or axis
   - Boolean operations (union, subtract, intersect)
   - Order of operations

10. MATERIAL AND COLOR SPECIFICATIONS:
    - Primary colors (hex codes)
    - Material types (metal, plastic, glass, rubber)
    - Surface properties (glossy, matte, metallic)
    - Transparency levels
    - Texture patterns

CRITICAL: Be OBSESSIVELY detailed. Imagine you're creating a blueprint that someone could use to manufacture this object without ever seeing it.`
    }
  ];

  if (referenceImage) {
    messages.push({
      role: 'user',
      content: [
        {
          type: 'text',
          text: `Conduct a COMPREHENSIVE MULTI-VIEW ANALYSIS of this image for: ${description}

Analyze from EVERY angle (front, side, top, bottom, 3/4 views).
Document EVERY visible detail, no matter how small.
Provide EXACT proportions and dimensions.
Describe EVERY curve, edge, surface, and feature.
This analysis will be used to create a PHOTOREALISTIC 3D CAD model.`
        },
        {
          type: 'image_url',
          image_url: {
            url: referenceImage
          }
        }
      ]
    });
  } else {
    messages.push({
      role: 'user',
      content: `Conduct a COMPREHENSIVE MULTI-VIEW ANALYSIS for: ${description}

Research this object thoroughly. Analyze from EVERY angle (front, side, top, bottom, 3/4 views).
Document EVERY detail of the real object, no matter how small.
Provide EXACT proportions and dimensions based on the actual object.
Describe EVERY curve, edge, surface, and feature.
This analysis will be used to create a PHOTOREALISTIC 3D CAD model that looks IDENTICAL to the real object.`
    });
  }

  const analysis = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages,
    max_tokens: 8000,
    temperature: 0.2
  });

  return analysis.choices[0].message.content;
}

// STAGE 2: Dimensional Verification and Proportion Check
async function verifyProportions(description, analysis) {
  console.log('   → Verifying proportions and dimensions...');
  
  const verification = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are a precision measurement specialist. Review the CAD analysis and verify all proportions are accurate to the real object.

Check for:
- Dimensional accuracy
- Proportion correctness
- Scale consistency
- Measurement units
- Relative sizing between components

Output a CORRECTED and VERIFIED specification with exact measurements.`
      },
      {
        role: 'user',
        content: `Verify and correct the proportions for: ${description}

Original Analysis:
${analysis}

Provide CORRECTED specifications with verified measurements and proportions that match the real object EXACTLY.`
      }
    ],
    max_tokens: 6000,
    temperature: 0.1
  });

  return verification.choices[0].message.content;
}

// Generate professional Three.js code with advanced techniques
async function generateAdvancedThreeJSCode(description, specifications) {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are an expert 3D modeling engineer creating PROFESSIONAL, HIGHLY DETAILED CAD models using Three.js.

AVAILABLE TECHNIQUES:

1. BASIC GEOMETRIES:
   - BoxGeometry, SphereGeometry, CylinderGeometry, ConeGeometry
   - TorusGeometry, TorusKnotGeometry, RingGeometry
   - LatheGeometry (for rotational profiles)
   - ExtrudeGeometry (for 2D shapes with depth)

2. ADVANCED GEOMETRIES:
   - Use THREE.Shape for custom 2D profiles
   - Use THREE.Path for curves and paths
   - Use THREE.CatmullRomCurve3 for smooth 3D curves
   - Use THREE.TubeGeometry for pipes and tubes along curves
   - Use LatheGeometry with detailed profiles for rotational symmetry
   - Use ExtrudeGeometry with bezier curves for complex extrusions

3. CSG OPERATIONS (Constructive Solid Geometry):
   - Create complex shapes by combining primitives
   - Use multiple meshes positioned precisely
   - Simulate boolean operations through careful positioning

4. DETAIL TECHNIQUES:
   - Add bevels and fillets using rounded geometries
   - Create patterns using arrays of small geometries
   - Use multiple segments for smooth curves
   - Add surface details with displaced geometries
   - Create holes and cutouts with precise positioning

5. PROFESSIONAL PRACTICES:
   - Use accurate real-world proportions
   - Add fine details (screws, panels, seams, vents)
   - Create smooth transitions between parts
   - Use appropriate segment counts for curves (32-64 for smooth)
   - Layer multiple geometries for depth and realism

CODE STRUCTURE:
function createModel() {
  const meshes = [];
  
  // Create main body with detailed profile
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(x, y);
  bodyShape.lineTo(x, y);
  bodyShape.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y); // For curves
  
  const extrudeSettings = {
    steps: 2,
    depth: depth,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.1,
    bevelSegments: 5
  };
  
  const bodyGeometry = new THREE.ExtrudeGeometry(bodyShape, extrudeSettings);
  meshes.push({
    geometry: bodyGeometry,
    position: [x, y, z],
    rotation: [rx, ry, rz],
    color: 0xHEXCOLOR,
    castShadow: true
  });
  
  // Add detailed components
  // ... more detailed parts ...
  
  return meshes;
}

CRITICAL REQUIREMENTS:
1. Create AT LEAST 40-80 separate components for complex objects (MORE is better)
2. Follow the specifications EXACTLY - match EVERY dimension, curve, and feature
3. Recreate EVERY detail mentioned in the analysis, no matter how small
4. Use curves, extrusions, and lathe operations for organic shapes
5. Add ALL micro-details: panel lines, vents, screws, seams, badges, buttons, etc.
6. Use accurate proportions - measurements must match specifications EXACTLY
7. Create smooth surfaces with high segment counts (64-128 for curves)
8. Return ONLY executable JavaScript code
9. NO markdown, NO explanations, NO comments except brief inline ones
10. Each mesh must have: geometry (THREE.BufferGeometry object), position, rotation, color
11. MUST use function name 'createModel' - NO OTHER NAMES
12. For LatheGeometry, use array of THREE.Vector2 points: [new THREE.Vector2(x, y), ...]
13. Match the EXACT shape from ALL views (front, side, top, bottom)
14. Prioritize ACCURACY over simplicity - complex is better than simple

⚠️ CRITICAL ORIENTATION RULES (COMMON AI MISTAKES TO AVOID):

STAIRS:
- Steps MUST be HORIZONTAL (walkable surfaces)
- For spiral stairs: rotate around Y-axis for spiral, keep steps horizontal
- WRONG: rotation: [Math.PI/2, 0, 0] (makes steps vertical - NOT WALKABLE)
- RIGHT: rotation: [0, angle, 0] for spiral, minimal X/Z rotation
- Each step is a flat BoxGeometry with width > height

WHEELS (Cars, Vehicles):
- Wheels MUST be UPRIGHT circles facing forward/backward
- WRONG: rotation: [0, 0, Math.PI/2] (sideways wheels)
- RIGHT: rotation: [Math.PI/2, 0, 0] or [0, Math.PI/2, 0] depending on axis
- Use CylinderGeometry or LatheGeometry for wheel shape
- Position at corners of vehicle body

VEHICLE BODIES:
- MUST have a main chassis/body as the largest component
- Body should be a BoxGeometry, ExtrudeGeometry, or combination
- Position at center, other parts attach to it
- NEVER skip the main body - it's the most important part

RAILINGS:
- Vertical posts MUST extend upward (Y-axis)
- WRONG: horizontal cylinders
- RIGHT: CylinderGeometry with height > radius, minimal rotation
- Position along stairs or platforms

GENERAL ORIENTATION:
- X-axis: left-right (width)
- Y-axis: up-down (height) 
- Z-axis: front-back (depth)
- Horizontal surfaces: minimal rotation or Y-axis rotation only
- Vertical elements: use Y-axis for height dimension
- ALWAYS think: "Would this work in the real world?"

QUALITY STANDARDS:
- The model must be PHOTOREALISTIC and INDISTINGUISHABLE from the real object
- Every curve must be smooth and accurate
- Every proportion must match the specifications exactly
- Every detail must be present
- The model should look professional, not amateur`
      },
      {
        role: 'user',
        content: `Create a PHOTOREALISTIC, HIGHLY DETAILED Three.js model based on these comprehensive specifications:

Object: ${description}

COMPREHENSIVE MULTI-VIEW SPECIFICATIONS:
${specifications}

MANDATORY REQUIREMENTS:
1. Create 50-100+ components (the more detail, the better)
2. Follow specifications EXACTLY - match EVERY dimension and proportion
3. Recreate EVERY feature from ALL views (front, side, top, bottom)
4. Include EVERY micro-detail mentioned (screws, panel lines, vents, etc.)
5. Use advanced geometries for complex shapes
6. Make curves smooth with high segment counts (64-128)
7. The final model must look IDENTICAL to the real object

Return ONLY the JavaScript code that creates a model matching these specifications PERFECTLY.`
      }
    ],
    temperature: 0.3,
    max_tokens: 16000
  });

  let code = completion.choices[0].message.content.trim();
  code = code.replace(/```javascript\n?/g, '').replace(/```js\n?/g, '').replace(/```\n?/g, '').trim();
  
  // Fix function name if AI used wrong name
  code = code.replace(/function\s+create\w+Model\s*\(/g, 'function createModel(');
  
  // Fix LatheGeometry usage if needed
  code = code.replace(/\.extractPoints\([^)]+\)\.shape/g, '');
  
  return code;
}

// Refine the model iteratively
async function refineModel(description, currentCode, iteration = 1) {
  if (iteration > 2) return currentCode; // Max 2 refinements

  const refinement = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are refining a Three.js CAD model. Your goal is to add MORE DETAIL and improve realism.

REFINEMENT TASKS:
1. Add 10-20 more detailed components
2. Improve curves and organic shapes
3. Add fine surface details (panel lines, screws, vents, seams)
4. Enhance proportions for accuracy
5. Add more realistic features
6. Use advanced geometries (ExtrudeGeometry, LatheGeometry, TubeGeometry)
7. Increase segment counts for smoother curves

Return ONLY the improved JavaScript code. No explanations.`
      },
      {
        role: 'user',
        content: `Refine this Three.js model of "${description}". Add significantly more detail, improve accuracy, and make it look professional:\n\n${currentCode}\n\nAdd at least 15 more detailed components and improve all curves and surfaces.`
      }
    ],
    temperature: 0.3,
    max_tokens: 16000
  });

  let refined = refinement.choices[0].message.content.trim();
  refined = refined.replace(/```javascript\n?/g, '').replace(/```js\n?/g, '').replace(/```\n?/g, '').trim();
  
  // Fix function name if AI used wrong name
  refined = refined.replace(/function\s+create\w+Model\s*\(/g, 'function createModel(');
  
  // Fix LatheGeometry usage if needed
  refined = refined.replace(/\.extractPoints\([^)]+\)\.shape/g, '');
  
  return refined;
}

// Generate 3D model from text description
app.post('/api/generate', async (req, res) => {
  try {
    let { description, referenceImage, enableRefinement } = req.body;

    // Handle case where description might be nested in an object
    if (typeof description === 'object' && description.description) {
      enableRefinement = description.enableRefinement;
      referenceImage = description.referenceImage;
      description = description.description;
    }

    if (!description || typeof description !== 'string') {
      return res.status(400).json({ error: 'Description is required and must be a string' });
    }

    console.log('\n=== Generating PHOTOREALISTIC CAD Model ===');
    console.log('Description:', description);
    console.log('Reference Image:', referenceImage ? 'Yes' : 'No');
    console.log('Refinement:', enableRefinement ? 'Enabled' : 'Disabled');

    // STAGE 1: Comprehensive Multi-View Analysis
    console.log('\n[STAGE 1/4] Comprehensive Multi-View Analysis...');
    const comprehensiveAnalysis = await comprehensiveObjectAnalysis(description, referenceImage);
    console.log('✓ Multi-view analysis complete');

    // STAGE 2: Dimensional Verification
    console.log('\n[STAGE 2/4] Verifying Proportions and Dimensions...');
    const verifiedSpecifications = await verifyProportions(description, comprehensiveAnalysis);
    console.log('✓ Proportions verified and corrected');

    // STAGE 3: Generate Advanced Three.js code
    console.log('\n[STAGE 3/6] Generating Photorealistic Three.js Code...');
    let threeJSCode = await generateAdvancedThreeJSCode(description, verifiedSpecifications);
    console.log('✓ Initial code generated (50-100+ components)');

    // STAGE 4: RIGOROUS VALIDATION & CORRECTION (NEW!)
    console.log('\n[STAGE 4/6] Rigorous Validation & Correction...');
    const validationResult = await validateAndCorrectModel(
      description, 
      threeJSCode, 
      verifiedSpecifications,
      2 // Max 2 correction iterations
    );
    threeJSCode = validationResult.code;
    console.log(`✓ Validation complete - ${validationResult.passed ? 'PASSED' : 'CORRECTED'} (${validationResult.iterationsNeeded} iterations)`);

    // STAGE 5: Geometric Correctness Check
    console.log('\n[STAGE 5/6] Geometric Correctness Check...');
    const geometricIssues = checkGeometricCorrectness(threeJSCode);
    if (geometricIssues.length === 0) {
      console.log('✓ All geometric checks passed');
    }

    // STAGE 6: Optional Refinement
    if (enableRefinement) {
      console.log('\n[STAGE 6/6] Refining Model for Maximum Detail...');
      threeJSCode = await refineModel(description, threeJSCode);
      console.log('✓ Model refined with additional details');
      
      // Re-validate after refinement
      console.log('\n[STAGE 6/6] Re-validating refined model...');
      const revalidationResult = await validateAndCorrectModel(
        description, 
        threeJSCode, 
        verifiedSpecifications,
        1 // Only 1 iteration for refinement validation
      );
      threeJSCode = revalidationResult.code;
      console.log(`✓ Re-validation complete - ${revalidationResult.passed ? 'PASSED' : 'CORRECTED'}`);
    }

    console.log('\n=== ✅ PRODUCTION-GRADE MODEL GENERATION COMPLETE ===\n');

    res.json({
      success: true,
      code: threeJSCode,
      specifications: verifiedSpecifications,
      description: description,
      type: 'advanced-threejs',
      validation: {
        passed: validationResult.passed,
        iterations: validationResult.iterationsNeeded,
        geometricIssues: geometricIssues
      }
    });

  } catch (error) {
    console.error('Error generating model:', error);
    res.status(500).json({
      error: 'Failed to generate model',
      details: error.message,
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'AI CAD Generator API is running' });
});

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/build/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});
