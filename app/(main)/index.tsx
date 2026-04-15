import { supabase } from '@/src/api/supabase';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Button, Text, View } from 'react-native';

export default function MainScreen() {

    useEffect(() => {
        registerForPush();
        listenToNotifications();
    }, [])

    const registerForPush = async () => {
        // if (!Device.isDevice) {
        //     console.log('use real device for push');
        //     return;
        // }

        const { status } = await Notifications.requestPermissionsAsync();

        if (status !== 'granted') {
            console.log('permission not granted');
            return;
        }

        const tokenData = await Notifications.getExpoPushTokenAsync();
        const token = tokenData.data;

        console.log("PUSH tokne", token);

        const { data } = await supabase.auth.getUser();
        if (data.user) {
            await supabase.from('profiles').upsert({
                id: data.user.id,
                push_token: token,
            });
        }
    }

    const listenToNotifications = () => {
        Notifications.addNotificationResponseReceivedListener(() => {
            router.push('/(main)/deliveries');
        })
    }

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.replace('/(auth)/login');
    };

    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text>Main Screen</Text>

            <Button title="Logout" onPress={handleLogout} />

            <Button
                title="Go to Deliveries"
                onPress={() => router.push('/(main)/deliveries')}
            />
        </View>
    );
}