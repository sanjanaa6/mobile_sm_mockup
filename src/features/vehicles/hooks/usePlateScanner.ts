import { recognizePlate } from '@/services/plateRecognizer';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert } from 'react-native';

interface UsePlateScannerReturn {
  isCameraLoading: boolean;
  scanPlate: () => Promise<string | null>;
  requestCameraPermission: () => Promise<boolean>;
}

export function usePlateScanner(): UsePlateScannerReturn {
  const [isCameraLoading, setIsCameraLoading] = useState(false);

  const requestCameraPermission = async (): Promise<boolean> => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Camera Permission Required',
          'Please allow camera access in your device settings to scan number plates.'
        );
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      return false;
    }
  };

  const scanPlate = async (): Promise<string | null> => {
    try {
      // Check permission first
      const hasPermission = await requestCameraPermission();
      if (!hasPermission) {
        return null;
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: 'images',
        allowsEditing: false,
        quality: 0.8,
      });

      // User cancelled
      if (result.canceled || !result.assets?.[0]?.uri) {
        return null;
      }

      const imageUri = result.assets[0].uri;
      setIsCameraLoading(true);

      try {
        const plate = await recognizePlate(imageUri);
        return plate;
      } catch (apiError: any) {
        console.error('Plate recognition failed:', apiError);
        throw new Error('Could not extract plate. Please enter manually.');
      } finally {
        setIsCameraLoading(false);
      }
    } catch (error: any) {
      setIsCameraLoading(false);
      console.error('Camera error:', error);
      throw error;
    }
  };

  return {
    isCameraLoading,
    scanPlate,
    requestCameraPermission,
  };
}
