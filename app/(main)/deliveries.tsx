import { useAuth } from '@/src/hooks/useAuth';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Button, FlatList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../src/api/supabase';

export default function DeliveriesScreen() {
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading || !user) return;

    let channel: any;

    const init = async () => {
      await fetchDeliveries(user.id);
      channel = subscribeToChanges(user.id);
    };

    init();

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, [user, loading]);

  const fetchDeliveries = async (userId: string) => {
    const { data, error } = await supabase
      .from('deliveries')
      .select('*')
      .eq('driver_id', userId);

    if (error) {
      console.error('Error fetching deliveries:', error);
      return;
    }

    setDeliveries(data || []);
  };

  const subscribeToChanges = (userId: string) => {
    return supabase
      .channel(`deliveries-${userId}-${Date.now()}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'deliveries',
          filter: `driver_id=eq.${userId}`,
        },
        () => {
          fetchDeliveries(userId);
        }
      )
      .subscribe();
  };

  const renderItem = ({ item }: any) => (
    <View style={{ padding: 15, borderBottomWidth: 1, borderColor: '#ddd' }}>
      <Text>Order: {item.id}</Text>
      <Text>Name: {item.customer_name}</Text>
      <Text>Address: {item.address}</Text>
      <Text>Status: {item.status}</Text>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView>
        <Text>Loading...</Text>
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView>
        <Text>User not authenticated</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={{ padding: 10 }}>
        <Button
          title="Back to main screen"
          onPress={() => router.push('/(main)')}
        />
      </View>

      <FlatList
        data={deliveries}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 80 }}
        ListEmptyComponent={
          <Text style={{ padding: 20 }}>
            No deliveries found for driver - {user.email}
          </Text>
        }
      />

      <View style={{ padding: 10 }}>
        <Button
          title="View Optimized Route"
          onPress={() => router.push('/(main)/route')}
        />
      </View>
    </SafeAreaView>
  );
}