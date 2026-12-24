import { useCallback, useEffect, useRef, useState } from 'react';

export type PermissionStateLabel = 'prompt' | 'granted' | 'denied' | 'unavailable';

export interface LiveGpsPosition {
  lat: number;
  lng: number;
  accuracy: number;
  heading: number | null;
  speed: number | null;
  timestamp: number;
}

export function useDevicePermissions() {
  const [cameraPermission, setCameraPermission] = useState<PermissionStateLabel>(() =>
    typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function'
      ? 'prompt'
      : 'unavailable'
  );
  const [gpsPermission, setGpsPermission] = useState<PermissionStateLabel>(() =>
    typeof navigator !== 'undefined' && 'geolocation' in navigator ? 'prompt' : 'unavailable'
  );

  const [isTracking, setIsTracking] = useState(false);
  const [liveLocation, setLiveLocation] = useState<LiveGpsPosition | null>(null);
  const [trail, setTrail] = useState<{ lat: number; lng: number }[]>([]);
  const [gpsError, setGpsError] = useState<string>('');
  const [cameraError, setCameraError] = useState<string>('');
  const watchIdRef = useRef<number | null>(null);

  // Sync current permission states via Permissions API where supported
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.permissions?.query) return;

    let camStatus: PermissionStatus | null = null;
    let geoStatus: PermissionStatus | null = null;

    const bind = async () => {
      try {
        camStatus = await navigator.permissions.query({ name: 'camera' as PermissionName });
        setCameraPermission(camStatus.state as PermissionStateLabel);
        camStatus.onchange = () => {
          if (camStatus) setCameraPermission(camStatus.state as PermissionStateLabel);
        };
      } catch {
        // Safari/older browsers do not support querying 'camera'
      }
      try {
        geoStatus = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
        setGpsPermission(geoStatus.state as PermissionStateLabel);
        geoStatus.onchange = () => {
          if (geoStatus) setGpsPermission(geoStatus.state as PermissionStateLabel);
        };
      } catch {
        // Ignore unsupported query
      }
    };

    bind();
    return () => {
      if (camStatus) camStatus.onchange = null;
      if (geoStatus) geoStatus.onchange = null;
    };
  }, []);

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
  }, []);

  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, [stopTracking]);

  const requestCameraPermission = useCallback(async (): Promise<boolean> => {
    setCameraError('');
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraPermission('unavailable');
      setCameraError('Camera access is not supported on this browser or device.');
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      stream.getTracks().forEach((track) => track.stop());
      setCameraPermission('granted');
      return true;
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setCameraPermission('denied');
        setCameraError('Camera permission was blocked. Allow camera access in browser site settings.');
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setCameraPermission('unavailable');
        setCameraError('No camera was detected on this device. You can upload a photo instead.');
      } else {
        setCameraError('Unable to access camera right now. Please try uploading a photo.');
      }
      return false;
    }
  }, []);

  const requestGpsOnce = useCallback((): Promise<LiveGpsPosition | null> => {
    setGpsError('');
    return new Promise((resolve) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        setGpsPermission('unavailable');
        setGpsError('GPS geolocation is not supported on this browser.');
        resolve(null);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const next: LiveGpsPosition = {
            lat: Number(pos.coords.latitude.toFixed(6)),
            lng: Number(pos.coords.longitude.toFixed(6)),
            accuracy: Math.round(pos.coords.accuracy),
            heading: pos.coords.heading,
            speed: pos.coords.speed,
            timestamp: pos.timestamp,
          };
          setGpsPermission('granted');
          setLiveLocation(next);
          resolve(next);
        },
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            setGpsPermission('denied');
            setGpsError('GPS location permission denied. Allow location access in browser site settings.');
          } else {
            setGpsError('Could not lock GPS signal right now. Move outdoors or pick on the map.');
          }
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
      );
    });
  }, []);

  const startTracking = useCallback(
    (onUpdate?: (pos: LiveGpsPosition) => void) => {
      setGpsError('');
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        setGpsPermission('unavailable');
        setGpsError('Live GPS tracking is not supported on this browser.');
        return;
      }
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      setIsTracking(true);
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const next: LiveGpsPosition = {
            lat: Number(pos.coords.latitude.toFixed(6)),
            lng: Number(pos.coords.longitude.toFixed(6)),
            accuracy: Math.round(pos.coords.accuracy),
            heading: pos.coords.heading,
            speed: pos.coords.speed,
            timestamp: pos.timestamp,
          };
          setGpsPermission('granted');
          setLiveLocation(next);
          setTrail((prev) => {
            const last = prev[prev.length - 1];
            if (last && Math.abs(last.lat - next.lat) < 0.00003 && Math.abs(last.lng - next.lng) < 0.00003) {
              return prev;
            }
            return [...prev.slice(-49), { lat: next.lat, lng: next.lng }];
          });
          onUpdate?.(next);
        },
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            setGpsPermission('denied');
            setGpsError('GPS location permission denied. Enable location in browser site settings.');
            stopTracking();
          } else {
            setGpsError('Waiting for accurate GPS signal...');
          }
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 3000 }
      );
    },
    [stopTracking]
  );

  return {
    cameraPermission,
    gpsPermission,
    cameraError,
    gpsError,
    isTracking,
    liveLocation,
    trail,
    requestCameraPermission,
    requestGpsOnce,
    startTracking,
    stopTracking,
  };
}
