import React, { useEffect, useMemo, useState } from "react";
import "../styles/CustomizationPage.css";

export default function CustomizationPage({
  selectedClothing,
  catalog = [],
  fabricLibrary = {},
  colors = [],
  patterns = [],
  initialCustomization,
  onSave,
  onBack,
}) {
  const [baseSuitType, setBaseSuitType] = useState(initialCustomization.baseSuitType || "base-suit-1");
  const [buttonSuitType, setButtonSuitType] = useState(initialCustomization.buttonSuitType || "button-1");
  const [suitColorType, setSuitColorType] = useState(initialCustomization.suitColorType || "#1a1a1a");
  const [fabricSuitType, setFabricSuitType] = useState(initialCustomization.fabricSuitType || "fabric-1");
  const [lapelPinType, setLapelPinType] = useState(initialCustomization.lapelPinType || "pin-1");
  const [customPrompt, setCustomPrompt] = useState(initialCustomization.customPrompt || "");
  const [generatedPrompt, setGeneratedPrompt] = useState(initialCustomization.generatedPrompt || "");
  const [aiImageUrl, setAiImageUrl] = useState(initialCustomization.aiImageUrl || "");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");

  const COLOR_NAMES = {
    "#1a1a1a": "black",
    "#2b6cb0": "blue",
    "#8b0000": "red",
    "#228b22": "green",
    "#4a4a4a": "charcoal",
    "#d69e2e": "golden yellow",
    "#f6e8c3": "cream",
    "#808080": "gray",
    "#ffffff": "white",
  };

  const baseSuitOptions = [
    { id: "base-suit-1", name: "Base suit pic1", image: "/images/base-suit-1.jpg" },
    { id: "base-suit-2", name: "Base suit pic2", image: "/images/base-suit-2.jpg" },
    { id: "base-suit-3", name: "Base suit pic3", image: "/images/base-suit-3.jpg" },
    { id: "base-suit-4", name: "Base suit pic4", image: "/images/base-suit-4.jpg" },
  ];

  const buttonSuitOptions = [
    { id: "button-1", name: "Button suit pic1", image: "/images/button-1.jpg" },
    { id: "button-2", name: "Button suit pic2", image: "/images/button-2.jpg" },
    { id: "button-3", name: "Button suit pic3", image: "/images/button-3.jpg" },
    { id: "button-4", name: "Button suit pic4", image: "/images/button-4.jpg" },
  ];

  const fabricSuitOptions = [
    { id: "fabric-1", name: "Fabric suit pic1", image: "/images/fabric-1.jpg" },
    { id: "fabric-2", name: "Fabric suit pic2", image: "/images/fabric-2.jpg" },
    { id: "fabric-3", name: "Fabric suit pic3", image: "/images/fabric-3.jpg" },
    { id: "fabric-4", name: "Fabric suit pic4", image: "/images/fabric-4.jpg" },
  ];

  const lapelPinOptions = [
    { id: "pin-1", name: "Pin suit pic1", image: "/images/pin-1.jpg" },
    { id: "pin-2", name: "Pin suit pic2", image: "/images/pin-2.jpg" },
    { id: "pin-3", name: "Pin suit pic3", image: "/images/pin-3.jpg" },
    { id: "pin-4", name: "Pin suit pic4", image: "/images/pin-4.jpg" },
  ];

  const colorOptions = [
    "#1a1a1a", "#2b6cb0", "#8b0000", "#228b22", 
    "#4a4a4a", "#d69e2e", "#f6e8c3", "#808080", "#ffffff"
  ];

  // Get the current selected images for preview
  const selectedBaseSuit = baseSuitOptions.find(option => option.id === baseSuitType);
  const selectedButtonSuit = buttonSuitOptions.find(option => option.id === buttonSuitType);
  const selectedFabricSuit = fabricSuitOptions.find(option => option.id === fabricSuitType);
  const selectedLapelPin = lapelPinOptions.find(option => option.id === lapelPinType);
  const [previewImage, setPreviewImage] = useState(selectedBaseSuit?.image || "");

  // Update preview when base suit changes
  useEffect(() => {
    const newBaseSuit = baseSuitOptions.find(option => option.id === baseSuitType);
    setPreviewImage(newBaseSuit?.image || "");
  }, [baseSuitType]);

  // Handle option selection with immediate preview update
  const handleBaseSuitSelect = (optionId) => {
    setBaseSuitType(optionId);
    const selectedOption = baseSuitOptions.find(opt => opt.id === optionId);
    setPreviewImage(selectedOption?.image || "");
  };

  const handleButtonSuitSelect = (optionId) => {
    setButtonSuitType(optionId);
  };

  const handleFabricSuitSelect = (optionId) => {
    setFabricSuitType(optionId);
  };

  const handleLapelPinSelect = (optionId) => {
    setLapelPinType(optionId);
  };

  const buildPrompt = () => {
    const baseSuitName = baseSuitOptions.find(opt => opt.id === baseSuitType)?.name || baseSuitType;
    const buttonSuitName = buttonSuitOptions.find(opt => opt.id === buttonSuitType)?.name || buttonSuitType;
    const fabricSuitName = fabricSuitOptions.find(opt => opt.id === fabricSuitType)?.name || fabricSuitType;
    const lapelPinName = lapelPinOptions.find(opt => opt.id === lapelPinType)?.name || lapelPinType;
    const colorName = COLOR_NAMES[suitColorType] || suitColorType;

    const promptParts = [
      `Take the base suit image and apply these modifications to it:`,
      `Change the color to exactly ${colorName}`,
      `Apply ${buttonSuitName} style to the buttons`,
      `Apply ${fabricSuitName} texture to the fabric`,
      `Add ${lapelPinName} as the lapel pin`,
      `Keep the original suit shape and structure, only modify these specific elements`,
      `Make it look realistic and photorealistic`,
      customPrompt && `Additional modifications: ${customPrompt}`,
    ].filter(Boolean);

    const finalPrompt = promptParts.join(". ");
    console.log("buildPrompt debug:", { suitColorType, colorName, finalPrompt });
    return finalPrompt;
  };

  const generateImage = async () => {
    const prompt = buildPrompt();
    setGeneratedPrompt(prompt);
    setIsGenerating(true);
    setError("");
    
    const stabilityApiKey = import.meta.env.VITE_STABILITY_API_KEY;
    
    console.log("Stability AI Key check:", stabilityApiKey ? "Key found" : "No key found");
    console.log("Key length:", stabilityApiKey?.length);
    
    if (!stabilityApiKey) {
      console.log("No Stability AI key, using fallback");
      const fallbackUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?bust=${Date.now()}`;
      setAiImageUrl(fallbackUrl);
      setIsGenerating(false);
      return;
    }

    try {
      // Get the base suit image
      const baseSuit = baseSuitOptions.find(option => option.id === baseSuitType);
      if (!baseSuit) {
        throw new Error("No base suit selected");
      }

      // Load and resize image to correct dimensions
      const imageResponse = await fetch(baseSuit.image);
      const imageBlob = await imageResponse.blob();
      
      // Create canvas to resize image
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      await new Promise((resolve) => {
        img.onload = resolve;
        img.src = URL.createObjectURL(imageBlob);
      });
      
      // Set canvas to allowed dimensions (1024x1024 for square)
      canvas.width = 1024;
      canvas.height = 1024;
      
      // Draw and resize image
      ctx.drawImage(img, 0, 0, 1024, 1024);
      
      // Convert to blob
      const resizedBlob = await new Promise((resolve) => {
        canvas.toBlob(resolve, 'image/jpeg', 0.9);
      });
      
      // Create FormData for multipart/form-data
      const formData = new FormData();
      formData.append('init_image', resizedBlob, 'base-suit-resized.jpg');
      formData.append('init_image_mode', 'IMAGE_STRENGTH');
      formData.append('image_strength', '0.75'); // Increased strength
      formData.append('text_prompts[0][text]', prompt);
      formData.append('text_prompts[0][weight]', '1');
      formData.append('samples', '1');
      formData.append('steps', '50'); // More steps for better quality
      formData.append('cfg_scale', '7');

      // Call Stability AI Image-to-Image API
      const stabilityResponse = await fetch('https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/image-to-image', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${stabilityApiKey}`,
          // Don't set Content-Type - let browser set it for FormData
        },
        body: formData,
      });

      if (!stabilityResponse.ok) {
        const errorText = await stabilityResponse.text();
        console.error("Stability AI Response Status:", stabilityResponse.status);
        console.error("Stability AI Response Headers:", stabilityResponse.headers);
        console.error("Stability AI Error Response:", errorText);
        throw new Error(`Stability AI failed: ${stabilityResponse.status} - ${errorText}`);
      }

      const stabilityData = await stabilityResponse.json();
      console.log("Stability AI Success Response:", stabilityData);

      // Get the generated image
      const generatedImage = stabilityData.artifacts[0].base64;
      const imageUrl = `data:image/png;base64,${generatedImage}`;
      
      console.log("Generated image size:", generatedImage.length);
      console.log("Generated image first 100 chars:", generatedImage.substring(0, 100));
      console.log("Full Stability AI response:", JSON.stringify(stabilityData, null, 2));
      console.log("Setting AI image URL:", imageUrl.substring(0, 100) + "...");
      
      setAiImageUrl(imageUrl);
      console.log("Generated image with Stability AI");

    } catch (err) {
      console.error("Stability AI Error:", err);
      console.log("Falling back to Pollinations");
      const fallbackUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?bust=${Date.now()}`;
      setAiImageUrl(fallbackUrl);
      setError("Stability AI unavailable. Using fallback generator.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadImage = () => {
    const imageUrl = aiImageUrl || previewImage;
    if (!imageUrl) return;
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = aiImageUrl ? `ai-suit-customization.png` : `base-suit-preview.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSave = () => {
    onSave({
      baseSuitType,
      buttonSuitType,
      suitColorType,
      fabricSuitType,
      lapelPinType,
      customPrompt,
      generatedPrompt,
      aiImageUrl,
    });
  };

  return (
    <div className="customization-page">
      <div className="customization-container">
        {/* Preview Panel */}
        <div className="preview-panel">
          <div className="preview-header">
            <h2>AI Photo Preview</h2>
            <p>Generate a photorealistic sample powered by Gemini 3 or the free fallback engine.</p>
          </div>
          <div className="ai-preview-box">
            {console.log("Preview render - aiImageUrl:", !!aiImageUrl, "previewImage:", !!previewImage)}
            {aiImageUrl ? (
              <img src={aiImageUrl} alt="AI generated garment preview" style={{ zIndex: 10, position: 'relative' }} />
            ) : previewImage ? (
              <img src={previewImage} alt="Selected base suit preview" onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }} />
            ) : (
              <div className="preview-placeholder">
                <span role="img" aria-label="sparkles">
                  
                </span>
                <p>No image yet. Select a base suit to see preview.</p>
              </div>
            )}
          </div>
          <div className="preview-actions">
            <button className="generate-btn" onClick={generateImage} disabled={isGenerating}>
              {isGenerating ? "Generating..." : " Generate Preview"}
            </button>
            <button className="download-btn" onClick={handleDownloadImage} disabled={!aiImageUrl && !previewImage}>
               Download Image
            </button>
          </div>
          {generatedPrompt && (
            <div className="prompt-chip">
              <strong>Prompt:</strong> {generatedPrompt}
            </div>
          )}
          {error && <p className="error-text">{error}</p>}
        </div>

        {/* Controls Panel */}
        <div className="controls-panel-custom">
          <h2>Design your Suit</h2>

          {/* Base Suits Type */}
          <div className="control-section">
            <label className="control-label">Base Suits Type</label>
            <div className="option-grid">
              {baseSuitOptions.map((option) => (
                <button
                  key={option.id}
                  className={`option-card ${baseSuitType === option.id ? "active" : ""}`}
                  onClick={() => handleBaseSuitSelect(option.id)}
                >
                  <img 
                    src={option.image} 
                    alt={option.name}
                    className="option-image"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div className="option-image-placeholder" style={{ display: 'none' }}>
                    {option.name}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Buttons Suits Type */}
          <div className="control-section">
            <label className="control-label">Buttons Suits Type</label>
            <div className="option-grid">
              {buttonSuitOptions.map((option) => (
                <button
                  key={option.id}
                  className={`option-card ${buttonSuitType === option.id ? "active" : ""}`}
                  onClick={() => handleButtonSuitSelect(option.id)}
                >
                  <img 
                    src={option.image} 
                    alt={option.name}
                    className="option-image"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div className="option-image-placeholder" style={{ display: 'none' }}>
                    {option.name}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Suit Color Type */}
          <div className="control-section">
            <label className="control-label">Suit Color Type</label>
            <div className="color-grid">
              {colorOptions.map((color) => (
                <button
                  key={color}
                  className={`color-swatch ${suitColorType === color ? "active" : ""}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setSuitColorType(color)}
                  title={COLOR_NAMES[color] || color}
                />
              ))}
            </div>
            <div className="custom-color-input">
              <input type="color" value={suitColorType} onChange={(e) => setSuitColorType(e.target.value)} />
              <span>Custom Color: {COLOR_NAMES[suitColorType] || suitColorType}</span>
            </div>
          </div>

          {/* Fabric Suits Type */}
          <div className="control-section">
            <label className="control-label">Fabric Suits Type</label>
            <div className="option-grid">
              {fabricSuitOptions.map((option) => (
                <button
                  key={option.id}
                  className={`option-card ${fabricSuitType === option.id ? "active" : ""}`}
                  onClick={() => handleFabricSuitSelect(option.id)}
                >
                  <img 
                    src={option.image} 
                    alt={option.name}
                    className="option-image"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div className="option-image-placeholder" style={{ display: 'none' }}>
                    {option.name}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Lapel Pin Suit Type */}
          <div className="control-section">
            <label className="control-label">Lapel Pin Suit Type</label>
            <div className="option-grid">
              {lapelPinOptions.map((option) => (
                <button
                  key={option.id}
                  className={`option-card ${lapelPinType === option.id ? "active" : ""}`}
                  onClick={() => handleLapelPinSelect(option.id)}
                >
                  <img 
                    src={option.image} 
                    alt={option.name}
                    className="option-image"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div className="option-image-placeholder" style={{ display: 'none' }}>
                    {option.name}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Design Prompt */}
          <div className="control-section">
            <label className="control-label">Unique Design Notes</label>
            <textarea
              className="prompt-textarea"
              placeholder="Describe special embroidery, accessories, setting, etc."
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
            />
            <small className="helper-text">
              Your inputs + selected options become the AI prompt to render the preview.
            </small>
          </div>

          
          <div className="action-buttons">
            <button className="btn-back" onClick={onBack}>
              ← Back
            </button>
            <button className="btn-next" onClick={handleSave}>
              Continue to Review →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
