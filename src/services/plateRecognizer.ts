/**
 * Plate Recognizer API Service
 * Sends a captured image to the PlateRecognizer API and returns the
 * top-scoring license plate number.
 *
 * API docs: https://guides.platerecognizer.com/docs/plate-reader/getting-started
 */

const API_URL = "https://api.platerecognizer.com/v1/plate-reader/";
const TOKEN = process.env.EXPO_PUBLIC_PLATE_RECOGNIZER_TOKEN || "";

export interface PlateRecognizerResult {
  plate: string;
  score: number;
  region?: {
    code: string;
    score: number;
  };
}

/**
 * Recognizes a license plate from an image URI (from expo-image-picker).
 * Returns the best-matching plate string (uppercase), or throws on failure.
 *
 * @param imageUri - Local URI from ImagePicker result (e.g. file://...)
 */
export async function recognizePlate(imageUri: string): Promise<string> {
  if (!TOKEN) {
    throw new Error("PlateRecognizer token is not configured in .env");
  }

  // Build multipart/form-data — required by the API
  const formData = new FormData();

  // React Native's FormData accepts an object with uri/name/type for file uploads
  const filename = imageUri.split("/").pop() ?? "plate.jpg";
  formData.append("upload", {
    uri: imageUri,
    name: filename,
    type: "image/jpeg",
  } as any);

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      Authorization: `Token ${TOKEN}`,
      // Do NOT set Content-Type manually — fetch sets it with the correct boundary
    },
    body: formData,
  });

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error("Plate recognition is not authorized. Please contact support.");
    }
    if (response.status === 429) {
      throw new Error("Plate recognition quota exceeded. Please try again later.");
    }
    if (response.status >= 500) {
      throw new Error("Plate recognition service is temporarily unavailable. Please try again.");
    }
    throw new Error("Could not read the plate. Please try again or enter it manually.");
  }

  const json = await response.json();

  // results is an array; the first entry is the highest-confidence plate
  if (!json.results || json.results.length === 0) {
    throw new Error("No plate detected. Please try again or enter the plate manually.");
  }

  const topResult: PlateRecognizerResult = json.results[0];
  return topResult.plate.toUpperCase();
}
