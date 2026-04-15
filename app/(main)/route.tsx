import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Button, FlatList, Text, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../src/api/supabase';

export default function RouteScreen() {
  const [location, setLocation] = useState<any>(null);
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const mapRef = useRef<any>(null);

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;

    const id = data.user.id;
    setUserId(id);

    await getLocation();
    await fetchDeliveries(id);
  };

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') throw new Error('Permission denied');

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setLocation({
        latitude: Number(loc.coords.latitude),
        longitude: Number(loc.coords.longitude),
      });
    } catch {
      // fallback
      setLocation({
        latitude: 19.0760,
        longitude: 72.8777,
      });
    }
  };

  const fetchDeliveries = async (userId: string) => {
    const { data } = await supabase
      .from('deliveries')
      .select('*')
      .eq('driver_id', userId)
      .eq('status', 'pending');

    if (data) {
      // 🔥 filter invalid coords early
      const valid = data.filter(
        (d) =>
          d.lat !== null &&
          d.lng !== null &&
          !isNaN(Number(d.lat)) &&
          !isNaN(Number(d.lng))
      );

      setDeliveries(valid);
    }
  };

  // 🔥 distance
  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) => {
    return Math.sqrt(
      Math.pow(lat2 - lat1, 2) + Math.pow(lon2 - lon1, 2)
    );
  };

  // 🔥 nearest neighbor
  const getOptimizedRoute = () => {
    if (!location || deliveries.length === 0) return deliveries;

    const remaining = [...deliveries];
    const route = [];

    let current = {
      latitude: location.latitude,
      longitude: location.longitude,
    };

    while (remaining.length > 0) {
      let nearestIndex = 0;
      let nearestDistance = Infinity;

      remaining.forEach((d, index) => {
        const dist = calculateDistance(
          current.latitude,
          current.longitude,
          Number(d.lat),
          Number(d.lng)
        );

        if (dist < nearestDistance) {
          nearestDistance = dist;
          nearestIndex = index;
        }
      });

      const nearest = remaining.splice(nearestIndex, 1)[0];
      route.push(nearest);

      current = {
        latitude: Number(nearest.lat),
        longitude: Number(nearest.lng),
      };
    }

    return route;
  };

  const optimizedDeliveries = getOptimizedRoute();

  // 🔥 fit map
  const fitMap = () => {
    if (!mapRef.current || !location) return;

    const coords = [
      location,
      ...optimizedDeliveries.map((d) => ({
        latitude: Number(d.lat),
        longitude: Number(d.lng),
      })),
    ];

    mapRef.current.fitToCoordinates(coords, {
      edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
      animated: true,
    });
  };

  useEffect(() => {
    if (location && optimizedDeliveries.length > 0) {
      setTimeout(fitMap, 500);
    }
  }, [location, deliveries]);

  const markDelivered = async (id: string) => {
    if (!userId) return;

    await supabase
      .from('deliveries')
      .update({ status: 'delivered' })
      .eq('id', id);

    fetchDeliveries(userId);
  };

  // 🔥 guard render
  if (!location || !location.latitude || !location.longitude) {
    return (
      <SafeAreaView>
        <Text>Loading location...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Button
        title="Back to Deliveries"
        onPress={() => router.push('/(main)/deliveries')}
      />

      {/* 🗺️ MAP */}
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.5,
          longitudeDelta: 0.5,
        }}
      >
        {/* Driver */}
        <Marker coordinate={location} title="You" />

        {/* Stops */}
        {optimizedDeliveries.map((d, index) => (
          <Marker
            key={d.id}
            coordinate={{
              latitude: Number(d.lat),
              longitude: Number(d.lng),
            }}
            title={`${index + 1}. ${d.customer_name}`}
            description={d.address}
          />
        ))}

        {/* Route line */}
        <Polyline
          coordinates={[
            location,
            ...optimizedDeliveries.map((d) => ({
              latitude: Number(d.lat),
              longitude: Number(d.lng),
            })),
          ]}
          strokeWidth={3}
        />
      </MapView>

      {/* 📋 LIST */}
      <View style={{ height: 250 }}>
        <FlatList
          data={optimizedDeliveries}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <View style={{ padding: 10 }}>
              <Text>
                {index + 1}. {item.customer_name}
              </Text>
              <Text>{item.address}</Text>

              <Button
                title="Delivered"
                onPress={() => markDelivered(item.id)}
              />
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}