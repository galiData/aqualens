// Image processing utilities for optimizing test strip analysis

// Compress and optimize image for better analysis
export const preprocessImage = async (file, maxWidth = 1024, quality = 0.9) => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // Calculate new dimensions maintaining aspect ratio
      let { width, height } = img;
      
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }

      // Set canvas dimensions
      canvas.width = width;
      canvas.height = height;

      // Apply image enhancements for better color detection
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      
      // Draw and enhance the image
      ctx.drawImage(img, 0, 0, width, height);
      
      // Apply subtle contrast enhancement
      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data;
      
      // Enhance contrast slightly for better color recognition
      const contrast = 1.1;
      const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));
      
      for (let i = 0; i < data.length; i += 4) {
        data[i] = Math.min(255, Math.max(0, factor * (data[i] - 128) + 128)); // Red
        data[i + 1] = Math.min(255, Math.max(0, factor * (data[i + 1] - 128) + 128)); // Green
        data[i + 2] = Math.min(255, Math.max(0, factor * (data[i + 2] - 128) + 128)); // Blue
      }
      
      ctx.putImageData(imageData, 0, 0);
      
      // Convert to blob
      canvas.toBlob(resolve, 'image/jpeg', quality);
    };

    img.src = URL.createObjectURL(file);
  });
};

// Validate image quality and provide feedback
export const validateImageQuality = async (file) => {
  return new Promise((resolve) => {
    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, img.width, img.height);
      const data = imageData.data;

      // Check image dimensions
      const minWidth = 400;
      const minHeight = 300;
      const isValidSize = img.width >= minWidth && img.height >= minHeight;

      // Calculate brightness and contrast
      let totalBrightness = 0;
      let brightnessValues = [];

      for (let i = 0; i < data.length; i += 4) {
        const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
        totalBrightness += brightness;
        brightnessValues.push(brightness);
      }

      const avgBrightness = totalBrightness / (data.length / 4);
      
      // Calculate contrast (standard deviation of brightness)
      const variance = brightnessValues.reduce((sum, brightness) => {
        return sum + Math.pow(brightness - avgBrightness, 2);
      }, 0) / brightnessValues.length;
      const contrast = Math.sqrt(variance);

      // Determine quality scores
      const brightnessScore = avgBrightness > 50 && avgBrightness < 200 ? 1 : 0.5;
      const contrastScore = contrast > 30 ? 1 : 0.6;
      const sizeScore = isValidSize ? 1 : 0.3;

      const overallScore = (brightnessScore + contrastScore + sizeScore) / 3;

      const issues = [];
      const suggestions = [];

      if (avgBrightness < 50) {
        issues.push('Image is too dark');
        suggestions.push('Take photo in better lighting');
      }
      if (avgBrightness > 200) {
        issues.push('Image is overexposed');
        suggestions.push('Reduce lighting or avoid direct flash');
      }
      if (contrast < 30) {
        issues.push('Low contrast - colors may be hard to distinguish');
        suggestions.push('Ensure test strip is clearly visible against background');
      }
      if (!isValidSize) {
        issues.push('Image resolution is too low');
        suggestions.push('Take a higher resolution photo');
      }

      resolve({
        isValid: overallScore > 0.7,
        score: overallScore,
        dimensions: { width: img.width, height: img.height },
        brightness: avgBrightness,
        contrast: contrast,
        issues,
        suggestions
      });
    };

    img.src = URL.createObjectURL(file);
  });
};

// Extract dominant colors from specific regions (useful for manual validation)
export const extractRegionColors = async (file, regions = []) => {
  return new Promise((resolve) => {
    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const results = regions.map(region => {
        const imageData = ctx.getImageData(
          region.x * img.width,
          region.y * img.height,
          region.width * img.width,
          region.height * img.height
        );
        
        const data = imageData.data;
        let r = 0, g = 0, b = 0;
        const pixelCount = data.length / 4;

        for (let i = 0; i < data.length; i += 4) {
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
        }

        return {
          region: region.name,
          avgColor: {
            r: Math.round(r / pixelCount),
            g: Math.round(g / pixelCount),
            b: Math.round(b / pixelCount)
          },
          hex: rgbToHex(
            Math.round(r / pixelCount),
            Math.round(g / pixelCount),
            Math.round(b / pixelCount)
          )
        };
      });

      resolve(results);
    };

    img.src = URL.createObjectURL(file);
  });
};

// Helper function to convert RGB to hex
const rgbToHex = (r, g, b) => {
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
};

// Get file size in MB
export const getFileSizeMB = (file) => {
  return (file.size / (1024 * 1024)).toFixed(2);
};