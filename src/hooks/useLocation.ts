import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

export const useLocation = () => {
  const [location, setLocation] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        throw new Error('Permission denied');
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setLocation(loc.coords);
    } catch (error) {
      console.log('Location error:', error);

      // fallback
      setLocation({
        latitude: 19.0760,
        longitude: 72.8777,
      });
    } finally {
      setLoading(false);
    }
  };

  return { location, loading };
};