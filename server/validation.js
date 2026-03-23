/**
 * RIGOROUS CAD MODEL VALIDATION SYSTEM
 * Based on CADCodeVerify (arxiv.org/abs/2410.05340) and professional CAD AI systems
 * 
 * This module implements multi-stage validation to ensure generated models are:
 * 1. Geometrically correct (orientation, placement, proportions)
 * 2. Structurally sound (no inverted/sideways components)
 * 3. Visually accurate (matches description from all angles)
 */

// OpenAI instance will be passed from index.js
let openai = null;

function setOpenAIInstance(instance) {
  openai = instance;
}

/**
 * STAGE 1: Generate Verification Questions
 * Creates specific yes/no questions to validate the model
 */
async function generateVerificationQuestions(description) {
  console.log('   → Generating verification questions...');
  
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are a CAD validation expert. Generate 5-8 specific YES/NO verification questions to validate a 3D CAD model.

Questions must check for:
1. ORIENTATION - Are components facing the correct direction? (e.g., "Are the stairs horizontal, not vertical?")
2. PLACEMENT - Are parts in the correct position? (e.g., "Are the wheels at the bottom of the car?")
3. STRUCTURE - Does the object have all required components? (e.g., "Does the car have a body?")
4. PROPORTIONS - Are dimensions realistic? (e.g., "Are the wheels proportional to the body?")
5. GEOMETRY - Are shapes correct? (e.g., "Are the railings vertical posts, not horizontal?")
6. COMPLETENESS - Are all described features present?

CRITICAL: Focus on common AI mistakes:
- Vertical stairs instead of horizontal
- Sideways wheels instead of upright
- Missing main body/chassis
- Inverted components
- Wrong axis orientation

Format: Return ONLY a JSON array of questions.`
      },
      {
        role: 'user',
        content: `Generate verification questions for: ${description}

Return format:
["Question 1?", "Question 2?", ...]`
      }
    ],
    temperature: 0.1,
    max_tokens: 1000
  });

  const content = response.choices[0].message.content.trim();
  // Extract JSON array
  const match = content.match(/\[[\s\S]*\]/);
  if (!match) {
    throw new Error('Failed to parse verification questions');
  }
  
  const questions = JSON.parse(match[0]);
  console.log(`   ✓ Generated ${questions.length} verification questions`);
  return questions;
}

/**
 * STAGE 2: Validate Generated Code
 * Analyzes the code to answer verification questions
 */
async function validateGeneratedCode(description, code, questions) {
  console.log('   → Validating generated code...');
  
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are a CAD code validation expert. Analyze Three.js code and answer verification questions.

For EACH question, you must:
1. Carefully examine the code
2. Check component orientations (rotation values)
3. Check positions (position arrays)
4. Verify geometry types and parameters
5. Answer YES, NO, or UNCLEAR
6. Provide detailed reasoning

CRITICAL CHECKS:
- Stairs: Steps should be horizontal (rotation around Y-axis for spiral)
- Wheels: Should be vertical circles (rotation to make them face forward/back)
- Bodies: Main chassis/body should exist as a large component
- Railings: Vertical posts (cylinders with height > width)
- Orientation: Check rotation arrays [x, y, z] carefully

Common AI mistakes to catch:
- rotation: [Math.PI/2, 0, 0] on stairs (makes them vertical - WRONG)
- wheels with rotation: [0, 0, Math.PI/2] (sideways - WRONG)
- Missing main body geometry
- Components on wrong axis`
      },
      {
        role: 'user',
        content: `Object: ${description}

GENERATED CODE:
\`\`\`javascript
${code}
\`\`\`

VERIFICATION QUESTIONS:
${questions.map((q, i) => `${i + 1}. ${q}`).join('\n')}

For each question, provide:
{
  "question": "...",
  "answer": "YES/NO/UNCLEAR",
  "reasoning": "Detailed explanation with code evidence",
  "codeEvidence": "Relevant code snippet if applicable"
}

Return as JSON array.`
      }
    ],
    temperature: 0.1,
    max_tokens: 4000
  });

  const content = response.choices[0].message.content.trim();
  const match = content.match(/\[[\s\S]*\]/);
  if (!match) {
    throw new Error('Failed to parse validation results');
  }
  
  const results = JSON.parse(match[0]);
  console.log(`   ✓ Validated ${results.length} questions`);
  
  // Count failures
  const failures = results.filter(r => r.answer === 'NO' || r.answer === 'UNCLEAR');
  console.log(`   → Failures: ${failures.length}/${results.length}`);
  
  return results;
}

/**
 * STAGE 3: Generate Corrective Feedback
 * Creates specific instructions to fix validation failures
 */
async function generateCorrectiveFeedback(description, code, validationResults) {
  console.log('   → Generating corrective feedback...');
  
  // Filter only failed validations
  const failures = validationResults.filter(r => r.answer === 'NO' || r.answer === 'UNCLEAR');
  
  if (failures.length === 0) {
    console.log('   ✓ No corrections needed - model passed validation');
    return null;
  }

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are a CAD correction expert. Generate SPECIFIC, ACTIONABLE feedback to fix validation failures.

For each failure, provide:
1. EXACT problem (with line numbers if possible)
2. EXACT solution (specific code changes)
3. WHY it's wrong and what the correct approach is

Be EXTREMELY specific:
- "Change rotation from [Math.PI/2, 0, 0] to [0, 0, 0]" 
- "Add main body: new THREE.BoxGeometry(10, 3, 5)"
- "Rotate wheels: rotation: [0, 0, Math.PI/2] → [Math.PI/2, 0, 0]"

Focus on ORIENTATION fixes:
- Stairs horizontal: rotation around Y-axis for spiral, minimal X/Z rotation
- Wheels upright: rotation to face forward (typically [Math.PI/2, 0, 0])
- Bodies: large central geometry
- Railings: vertical cylinders (height in Y-axis)`
      },
      {
        role: 'user',
        content: `Object: ${description}

VALIDATION FAILURES:
${failures.map((f, i) => `
${i + 1}. Question: ${f.question}
   Answer: ${f.answer}
   Reasoning: ${f.reasoning}
   Code Evidence: ${f.codeEvidence || 'N/A'}
`).join('\n')}

CURRENT CODE:
\`\`\`javascript
${code}
\`\`\`

Generate SPECIFIC corrective feedback to fix ALL failures. Be extremely detailed and actionable.`
      }
    ],
    temperature: 0.2,
    max_tokens: 3000
  });

  const feedback = response.choices[0].message.content.trim();
  console.log('   ✓ Generated corrective feedback');
  return feedback;
}

/**
 * STAGE 4: Apply Corrections
 * Regenerates code with corrective feedback
 */
async function applyCorrections(description, originalCode, feedback, specifications) {
  console.log('   → Applying corrections to code...');
  
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are a CAD code correction expert. Fix the generated Three.js code based on validation feedback.

CRITICAL REQUIREMENTS:
1. Fix ALL issues mentioned in the feedback
2. Maintain the same level of detail (50-100+ components)
3. Keep all good components, only fix the broken ones
4. Ensure correct orientations:
   - Stairs: horizontal steps (rotation around Y for spiral)
   - Wheels: upright and facing forward/back
   - Bodies: large central component
   - Railings: vertical posts
5. Use function name 'createModel'
6. Return ONLY executable JavaScript code

ORIENTATION GUIDELINES:
- Horizontal surfaces: minimal rotation or rotation around Y-axis
- Vertical elements: use Y-axis for height
- Wheels: rotation [Math.PI/2, 0, 0] to face forward
- Spiral stairs: rotation around Y-axis, steps remain horizontal

Return ONLY the corrected JavaScript code, no markdown, no explanations.`
      },
      {
        role: 'user',
        content: `Object: ${description}

SPECIFICATIONS:
${specifications}

ORIGINAL CODE (WITH ISSUES):
\`\`\`javascript
${originalCode}
\`\`\`

CORRECTIVE FEEDBACK:
${feedback}

Generate the CORRECTED code that fixes ALL issues while maintaining detail and accuracy.`
      }
    ],
    temperature: 0.3,
    max_tokens: 16000
  });

  let correctedCode = response.choices[0].message.content.trim();
  correctedCode = correctedCode.replace(/```javascript\n?/g, '').replace(/```js\n?/g, '').replace(/```\n?/g, '').trim();
  
  // Fix function name if needed
  correctedCode = correctedCode.replace(/function\s+create\w+Model\s*\(/g, 'function createModel(');
  
  // Fix LatheGeometry usage
  correctedCode = correctedCode.replace(/\.extractPoints\([^)]+\)\.shape/g, '');
  
  console.log('   ✓ Corrections applied');
  return correctedCode;
}

/**
 * MAIN VALIDATION PIPELINE
 * Implements the complete CADCodeVerify approach
 */
async function validateAndCorrectModel(description, code, specifications, maxIterations = 2) {
  console.log('\n🔍 === RIGOROUS VALIDATION SYSTEM ===');
  
  let currentCode = code;
  let iteration = 0;
  
  while (iteration < maxIterations) {
    console.log(`\n📋 Validation Iteration ${iteration + 1}/${maxIterations}`);
    
    // Stage 1: Generate verification questions
    const questions = await generateVerificationQuestions(description);
    
    // Stage 2: Validate current code
    const validationResults = await validateGeneratedCode(description, currentCode, questions);
    
    // Stage 3: Check if corrections needed
    const failures = validationResults.filter(r => r.answer === 'NO' || r.answer === 'UNCLEAR');
    
    if (failures.length === 0) {
      console.log('\n✅ VALIDATION PASSED - Model is correct!');
      return {
        code: currentCode,
        validationResults,
        iterationsNeeded: iteration + 1,
        passed: true
      };
    }
    
    console.log(`\n⚠️  Found ${failures.length} issues - generating corrections...`);
    
    // Stage 4: Generate corrective feedback
    const feedback = await generateCorrectiveFeedback(description, currentCode, validationResults);
    
    // Stage 5: Apply corrections
    currentCode = await applyCorrections(description, currentCode, feedback, specifications);
    
    iteration++;
  }
  
  console.log(`\n⚠️  Validation completed after ${maxIterations} iterations`);
  console.log('   → Some issues may remain - manual review recommended');
  
  return {
    code: currentCode,
    validationResults: null,
    iterationsNeeded: maxIterations,
    passed: false
  };
}

/**
 * GEOMETRIC CORRECTNESS CHECK
 * Validates basic geometric properties
 */
function checkGeometricCorrectness(code) {
  console.log('   → Checking geometric correctness...');
  
  const issues = [];
  
  // Check for common mistakes
  if (!code.includes('function createModel')) {
    issues.push('Missing createModel function');
  }
  
  if (!code.includes('return meshes')) {
    issues.push('Missing return statement');
  }
  
  // Check for suspicious rotations (likely mistakes)
  const suspiciousRotations = [
    /rotation:\s*\[\s*Math\.PI\s*\/\s*2\s*,\s*0\s*,\s*0\s*\]/g, // Might be wrong for stairs
    /rotation:\s*\[\s*0\s*,\s*0\s*,\s*Math\.PI\s*\/\s*2\s*\]/g  // Might be wrong for wheels
  ];
  
  suspiciousRotations.forEach(pattern => {
    const matches = code.match(pattern);
    if (matches && matches.length > 5) {
      issues.push(`Suspicious rotation pattern found ${matches.length} times - may indicate orientation issues`);
    }
  });
  
  if (issues.length > 0) {
    console.log(`   ⚠️  Found ${issues.length} geometric issues`);
    issues.forEach(issue => console.log(`      - ${issue}`));
  } else {
    console.log('   ✓ Basic geometric checks passed');
  }
  
  return issues;
}

module.exports = {
  setOpenAIInstance,
  validateAndCorrectModel,
  generateVerificationQuestions,
  validateGeneratedCode,
  generateCorrectiveFeedback,
  applyCorrections,
  checkGeometricCorrectness
};
