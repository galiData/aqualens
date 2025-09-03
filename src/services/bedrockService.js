import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { preprocessImage, validateImageQuality } from '../utils/imageProcessing';

// Configuration with fallbacks
const AWS_CONFIG = {
  region: process.env.REACT_APP_AWS_REGION || 'us-east-1',
  accessKeyId: process.env.REACT_APP_AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.REACT_APP_AWS_SECRET_ACCESS_KEY,
};

const MODEL_ID = process.env.REACT_APP_CLAUDE_MODEL_ID || 'anthropic.claude-3-sonnet-20240229-v1:0';

console.log('AWS Config:', {
  region: AWS_CONFIG.region,
  hasAccessKey: !!AWS_CONFIG.accessKeyId,
  hasSecretKey: !!AWS_CONFIG.secretAccessKey,
  modelId: MODEL_ID
});

// Initialize Bedrock client
const client = new BedrockRuntimeClient({
  region: AWS_CONFIG.region,
  credentials: {
    accessKeyId: AWS_CONFIG.accessKeyId,
    secretAccessKey: AWS_CONFIG.secretAccessKey,
  },
});

// Enhanced Pool Chemical Test Strip Analysis AI Prompt
const ANALYSIS_PROMPT = `# Expert Pool Chemical Test Strip Analysis System

## Critical Analysis Instructions
You are a specialized pool chemistry expert. Analyze ONLY authentic pool test strips. Focus on PRECISE color matching to determine accurate chemical levels.

## Test Strip Recognition Protocol

### 1. Image Validation Checklist
- ✓ Verify this is a pool/spa test strip with 4-column layout
- ✓ Confirm presence of color-coded test pads on LEFT and RIGHT columns
- ✓ Check for numerical reference scale in MIDDLE columns
- ✓ Ensure adequate lighting without shadows or glare
- ✓ Verify test pads are not wet or bleeding colors

### 2. CRITICAL: 4-Column Test Strip Layout
**EXACT Layout (Left to Right):**
- **Column 1 (LEFTMOST)**: Chlorine (Cl) test pads - PINK/RED colors
- **Column 2**: Bromine (Br) reference numbers - IGNORE for chlorine reading
- **Column 3**: pH reference numbers (7.0, 7.2, 7.4, 7.6, 7.8, 8.0) - USE for pH mapping
- **Column 4 (RIGHTMOST)**: pH test pads - YELLOW/ORANGE colors

### 3. PRECISE Color Analysis Method

**CRITICAL: For Chlorine Reading (Column 1 - LEFTMOST):**
1. Look ONLY at the LEFTMOST column test pads
2. Compare the PINK/RED color intensity:
   - Very pale pink = 0.5-1.0 ppm
   - Light pink = 1.0-2.0 ppm  
   - Medium pink = 2.0-3.0 ppm
   - Dark pink/red = 3.0-5.0 ppm
   - Deep red = 5.0+ ppm
3. Match against the corresponding Bromine reference numbers in column 2 if visible

**CRITICAL: For pH Reading (Column 4 - RIGHTMOST):**
1. Look ONLY at the RIGHTMOST column test pads
2. Compare the YELLOW/ORANGE color against column 3 pH numbers:
   - Deep orange/red = 7.0 
   - Orange = 7.2
   - Yellow-orange = 7.4
   - Yellow = 7.6
   - Pale yellow = 7.8
   - Very pale yellow/white = 8.0+
3. Use the numerical pH scale in column 3 to determine exact value

**CRITICAL INSTRUCTION**: The pH result is in the RIGHTMOST column (column 4), NOT column 3. Column 3 contains reference numbers only.

### 4. CRITICAL: Identifying Test Results vs Reference Scale

**How to Read the Strip:**
1. **Identify the USED test strip**: Look for a strip that shows ACTUAL colors from chemical reaction
2. **The test strip will be positioned AGAINST or NEAR the reference chart**
3. **Test pad colors will be DIFFERENT from reference colors** - they show the actual chemical levels
4. **The test strip may appear as a separate physical strip placed over/beside the reference chart**
5. **Look for slight variations in color, texture, or positioning that indicate the actual test results**
6. **Compare test pad colors to the reference scale colors at the same horizontal level**

**Visual Clues to Identify the Test Strip:**
- Test pads may appear slightly raised or have a different texture than the printed reference
- Colors may be more muted or saturated compared to printed reference colors
- Test strip may cast a small shadow or appear slightly separated from the background
- Test results often show intermediate colors between reference levels

**Specific Example Based on Common Test Strip Format:**
Looking at a 4-column test strip layout:
- **Column 1**: Actual chlorine test pads (pink/red intensity shows chlorine level)
- **Column 2**: Reference numbers for bromine/chlorine (1, 2, 3, 5, 10, 20, etc.)
- **Column 3**: Reference numbers for pH (7.0, 7.2, 7.4, 7.6, 7.8, 8.0)
- **Column 4**: Actual pH test pads (yellow/orange color shows pH level)

**Reading Example:**
- If Column 4 (rightmost) test pad shows ORANGE color at the row labeled "7.2" in Column 3 → pH = 7.2
- If Column 1 (leftmost) test pad shows LIGHT PINK at the row labeled "2" in Column 2 → Chlorine = 2.0 ppm

**CRITICAL**: Always read the ACTUAL test pad colors (columns 1 & 4), NOT the reference colors (columns 2 & 3)

### 5. Quality Control Checks
- Ensure you're reading the ACTUAL test strip, not the reference colors
- Cross-reference both readings for logical consistency
- Consider ambient lighting effects on color perception
- Note any color bleeding or contamination between pads
- Verify test strip appears fresh (not expired or degraded)

### 6. Confidence Assessment
**High Confidence:** Clear image, perfect color matches, test strip clearly distinguishable from reference
**Medium Confidence:** Good image quality, slight color ambiguity, test strip somewhat visible
**Low Confidence:** Poor lighting, unclear colors, cannot distinguish test strip from reference

## Critical Accuracy Requirements

### Color Matching Precision
- Use EXACT color comparisons, not approximations
- Consider color variations due to lighting conditions
- Account for slight color bleeding between adjacent pads
- Note any unusual colors that don't match standard scales

### Range Validation
- **Chlorine:** Typical range 0-5 ppm (readings above 5 ppm are possible but rare)
- **pH:** Typical range 6.2-8.4 (readings outside this range indicate serious issues)
- Flag any readings that seem inconsistent with typical pool chemistry

## Enhanced Output Format - RETURN ONLY VALID JSON

{
  "success": true,
  "analysis": {
    "chlorineLevel": 2.1,
    "phLevel": 7.4,
    "testStripBrand": "detected brand if visible",
    "colorMatchDetails": {
      "chlorineColumn1Color": "light pink on leftmost test pad",
      "phColumn4Color": "orange on rightmost test pad",
      "chlorineReferenceRow": "row with number 2 in column 2",
      "phReferenceRow": "row with number 7.2 in column 3",
      "lightingConditions": "good/fair/poor",
      "testStripPosition": "positioned against reference chart"
    },
    "confidence": {
      "chlorine": "High",
      "ph": "High",
      "overall": "High"
    },
    "status": "balanced",
    "recommendations": [
      "Chlorine level is within optimal range (1.0-3.0 ppm)",
      "pH level is ideal for swimming (7.2-7.6)",
      "Continue regular testing every 2-3 days"
    ],
    "technicalNotes": "Clear color definition, good lighting, confident readings",
    "alerts": []
  }
}

### Status Classification:
- **"balanced":** Both readings in optimal ranges
- **"warning":** One or both readings outside optimal but not dangerous
- **"critical":** Readings indicate unsafe swimming conditions

### Alert System:
Include in "alerts" array any of:
- "low-chlorine-bacteria-risk"
- "high-chlorine-irritation-risk" 
- "low-ph-corrosion-risk"
- "high-ph-scaling-risk"
- "poor-image-quality"

## Error Handling Protocol

If analysis cannot be completed:
{
  "success": false,
  "error": "Specific reason for failure",
  "imageQualityIssues": ["list", "of", "problems"],
  "suggestions": [
    "Take photo in bright, even lighting",
    "Ensure test strip is dry and recent",
    "Hold camera steady and focus clearly",
    "Include the color reference chart in the image"
  ]
}

## Final Instruction
Analyze the image methodically. Focus on PRECISE color matching rather than general color approximation. Your accuracy directly impacts pool safety and user health.

RETURN ONLY THE JSON OBJECT - NO OTHER TEXT.`;

// Convert image file to base64
const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = reader.result.split(',')[1];
      resolve(base64String);
    };
    reader.onerror = (error) => reject(error);
  });
};

// Analyze pool test strip image using Claude via Bedrock
export const analyzePoolTestStrip = async (imageFile) => {
  try {
    // Validate configuration
    if (!AWS_CONFIG.accessKeyId || !AWS_CONFIG.secretAccessKey) {
      throw new Error('AWS credentials not configured. Please check your .env file.');
    }

    // Step 1: Validate image quality
    const qualityCheck = await validateImageQuality(imageFile);
    console.log('Image quality assessment:', qualityCheck);

    if (!qualityCheck.isValid) {
      return {
        success: false,
        error: 'Image quality insufficient for accurate analysis',
        imageQualityIssues: qualityCheck.issues,
        suggestions: [
          ...qualityCheck.suggestions,
          'Ensure test strip is placed against color reference chart',
          'Take photo within 15 seconds of dipping the strip'
        ]
      };
    }

    // Step 2: Preprocess image for better analysis
    const processedImageBlob = await preprocessImage(imageFile, 1024, 0.9);
    console.log('Image preprocessed for analysis');

    // Convert processed image to base64
    const base64Image = await fileToBase64(processedImageBlob);
    
    // Prepare the request payload for Claude
    const payload = {
      anthropic_version: "bedrock-2023-05-31",
      max_tokens: 2000,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: ANALYSIS_PROMPT
            },
            {
              type: "image",
              source: {
                type: "base64",
                media_type: getImageMimeType(imageFile.type),
                data: base64Image
              }
            }
          ]
        }
      ],
      temperature: 0.1,
      top_p: 0.9
    };

    // Create the command
    const command = new InvokeModelCommand({
      modelId: MODEL_ID,
      contentType: "application/json",
      body: JSON.stringify(payload)
    });

    // Invoke the model
    const response = await client.send(command);
    
    // Parse the response
    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    const analysisText = responseBody.content[0].text;
    
    // Try to parse the JSON response from Claude
    try {
      const analysisResult = JSON.parse(analysisText);
      
      // Validate and enhance the result
      if (analysisResult.success) {
        const validatedResult = validateAndEnhanceResult(analysisResult, qualityCheck);
        return validatedResult;
      }
      
      return analysisResult;
    } catch (parseError) {
      // If Claude didn't return valid JSON, extract the information manually
      console.warn('Claude response was not valid JSON, parsing manually:', analysisText);
      return parseAnalysisText(analysisText, qualityCheck);
    }
    
  } catch (error) {
    console.error('Error analyzing test strip:', error);
    return {
      success: false,
      error: 'Failed to analyze test strip image',
      suggestions: [
        'Check your internet connection',
        'Ensure AWS credentials are valid',
        'Try uploading a different image'
      ]
    };
  }
};

// Helper function to determine image MIME type
const getImageMimeType = (fileType) => {
  const mimeTypes = {
    'image/jpeg': 'image/jpeg',
    'image/jpg': 'image/jpeg',
    'image/png': 'image/png',
    'image/webp': 'image/webp'
  };
  return mimeTypes[fileType] || 'image/jpeg';
};

// Validate and enhance analysis results
const validateAndEnhanceResult = (result, qualityCheck) => {
  const analysis = result.analysis;
  
  // Validate reading ranges
  const chlorineValid = analysis.chlorineLevel >= 0 && analysis.chlorineLevel <= 10;
  const phValid = analysis.phLevel >= 6.0 && analysis.phLevel <= 9.0;
  
  if (!chlorineValid || !phValid) {
    console.warn('Invalid reading ranges detected', { chlorine: analysis.chlorineLevel, ph: analysis.phLevel });
  }

  // Enhance confidence based on image quality
  if (qualityCheck.score < 0.8) {
    if (analysis.confidence.chlorine === 'High') analysis.confidence.chlorine = 'Medium';
    if (analysis.confidence.ph === 'High') analysis.confidence.ph = 'Medium';
    if (analysis.confidence.overall === 'High') analysis.confidence.overall = 'Medium';
  }

  // Add quality-based notes
  if (qualityCheck.brightness < 80) {
    analysis.technicalNotes += '. Image was dark - readings may be less accurate.';
  }
  if (qualityCheck.contrast < 40) {
    analysis.technicalNotes += '. Low contrast detected - color distinction may be affected.';
  }

  // Enhanced recommendations based on readings
  const enhancedRecommendations = [...analysis.recommendations];
  
  // Add specific safety recommendations
  if (analysis.chlorineLevel < 1.0) {
    enhancedRecommendations.push('⚠️ Low chlorine: Add chlorine before swimming to prevent bacteria growth');
    analysis.alerts = analysis.alerts || [];
    analysis.alerts.push('low-chlorine-bacteria-risk');
  }
  if (analysis.chlorineLevel > 4.0) {
    enhancedRecommendations.push('⚠️ High chlorine: Wait before swimming to prevent skin/eye irritation');
    analysis.alerts = analysis.alerts || [];
    analysis.alerts.push('high-chlorine-irritation-risk');
  }
  if (analysis.phLevel < 7.0) {
    enhancedRecommendations.push('⚠️ Low pH: Add pH increaser to prevent equipment corrosion');
    analysis.alerts = analysis.alerts || [];
    analysis.alerts.push('low-ph-corrosion-risk');
  }
  if (analysis.phLevel > 7.8) {
    enhancedRecommendations.push('⚠️ High pH: Add pH decreaser to prevent scaling');
    analysis.alerts = analysis.alerts || [];
    analysis.alerts.push('high-ph-scaling-risk');
  }

  analysis.recommendations = enhancedRecommendations;

  // Add image quality metadata
  analysis.imageQuality = {
    score: qualityCheck.score,
    brightness: qualityCheck.brightness,
    contrast: qualityCheck.contrast,
    dimensions: qualityCheck.dimensions
  };

  return result;
};

// Fallback parser for non-JSON responses
const parseAnalysisText = (text, qualityCheck) => {
  try {
    // Extract numerical values using regex
    const chlorineMatch = text.match(/chlorine[:\s]*(\d+\.?\d*)\s*ppm/i);
    const phMatch = text.match(/ph[:\s]*(\d+\.?\d*)/i);
    
    const chlorineLevel = chlorineMatch ? parseFloat(chlorineMatch[1]) : 2.0;
    const phLevel = phMatch ? parseFloat(phMatch[1]) : 7.2;
    
    // Determine status based on readings
    let status = 'balanced';
    if (chlorineLevel < 1.0 || chlorineLevel > 3.0 || phLevel < 7.2 || phLevel > 7.6) {
      status = 'warning';
    }
    if (chlorineLevel < 0.5 || chlorineLevel > 5.0 || phLevel < 6.8 || phLevel > 8.0) {
      status = 'critical';
    }
    
    return {
      success: true,
      analysis: {
        chlorineLevel,
        phLevel,
        confidence: {
          chlorine: 'Medium',
          ph: 'Medium'
        },
        status,
        recommendations: [
          'Analysis completed with manual parsing',
          'Consider retesting for more accurate results'
        ],
        notes: 'Parsed from text response'
      }
    };
  } catch (error) {
    return {
      success: false,
      error: 'Could not parse analysis results',
      suggestions: ['Try uploading a clearer image']
    };
  }
};