import * as ort from 'onnxruntime-web';

let modelSession: ort.InferenceSession | null = null;
let currentLanguage: string = 'isl'; // 'isl' or 'bsl'

// In a real environment, you must place the model in the dist folder via webpack, 
// and fetch it via chrome.runtime.getURL
const MODEL_PATHS: Record<string, string> = {
  isl: chrome.runtime.getURL('mock_isl_model.onnx'),   
  bsl: chrome.runtime.getURL('mock_bsl_model.onnx')
};

export async function loadONNXModel(lang: string = 'isl') {
  try {
    console.log(`[SignBridge Edge] Loading ONNX model for: ${lang}`);
    currentLanguage = lang;
    
    // Set WASM paths explicitly if needed in MV3
    ort.env.wasm.wasmPaths = chrome.runtime.getURL('');

    // Let's create a try/catch specifically for the fact this is a dummy model
    modelSession = await ort.InferenceSession.create(MODEL_PATHS[lang]);
    console.log(`[SignBridge Edge] ${lang.toUpperCase()} Model loaded successfully!`);
  } catch (err) {
    console.warn(`[SignBridge Edge] Model load failed (expected if mock_model.onnx doesn't exist):`, err);
    modelSession = null;
  }
}

export async function edgeInference(landmarks: any[]): Promise<string | null> {
  // If no model exists, simulate a lightweight inference to prevent error crashing
  if (!modelSession) {
    if (Math.random() < 0.1) {
      return currentLanguage === 'isl' ? "MOCK ISL PREDICTION" : "MOCK BSL PREDICTION";
    }
    return null;
  }

  try {
    // MediaPipe Hands/Holistic yields exactly 543 layout. 
    // Usually reshaped into a standard Tensor
    const flatData = Float32Array.from(landmarks.flatMap(l => [l.x, l.y, l.z]));
    
    // Note: Tensor dimensions depend precisely on how the ONNX graph was exported!
    // Example: (1 Batch, 543 Landmarks, 3 Chords)
    const tensor = new ort.Tensor('float32', flatData, [1, 543, 3]);

    const feeds: Record<string, ort.Tensor> = {};
    feeds[modelSession.inputNames[0]] = tensor;

    const results = await modelSession.run(feeds);
    
    // Example: the output layer is named 'output' and provides probability logits
    const logits = results[modelSession.outputNames[0]].data as Float32Array;
    
    // Just a mocked argmax finder
    let maxIdx = 0;
    for (let i=1; i < logits.length; i++) {
        if(logits[i] > logits[maxIdx]) maxIdx = i;
    }

    // Mock dictionary token map
    const VOCAB = ["HELLO", "WORLD", "WHAT", "IS", "YOUR", "NAME"];
    return VOCAB[maxIdx % VOCAB.length]; 
  } catch (e) {
    console.error("[SignBridge Edge] Inference Error:", e);
    return null;
  }
}
