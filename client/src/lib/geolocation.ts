import { apiRequest } from './queryClient';

export async function captureAndSendLocation(): Promise<void> {
  try {
    if (!navigator.geolocation) {
      console.debug('[Geolocation] Browser does not support geolocation');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          await apiRequest('/api/location', {
            method: 'POST',
            body: JSON.stringify({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            }),
          });
          console.debug('[Geolocation] Location captured and sent');
        } catch (error) {
          console.debug('[Geolocation] Failed to send location:', error);
        }
      },
      (error) => {
        console.debug('[Geolocation] Permission denied or error:', error.code);
      },
      {
        enableHighAccuracy: false,
        timeout: 5000,
        maximumAge: 3600000, // 1 hour cache
      }
    );
  } catch (error) {
    console.debug('[Geolocation] Error:', error);
  }
}
