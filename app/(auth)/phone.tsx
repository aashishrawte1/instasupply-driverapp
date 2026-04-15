import { supabase } from "@/src/api/supabase";
import { router } from "expo-router";
import { useState } from "react";
import { Button, Text, TextInput } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PhoneScreen() {
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);

    const sendOTP = async () => {
        setLoading(true);

        const { data, error } = await supabase.auth.signInWithOtp({
            phone,
        });

        if(error) {
            alert(error.message);
            setLoading(false);
            return;
        }

        router.push({
            pathname: '/(auth)/otp',
            params: { phone },
        });
        setLoading(false);
    };

    return (
        <SafeAreaView style={{ padding: 20 }}>
            <Text>Enter Phone Number</Text>
            <TextInput
                placeholder="+91XXXXXXXXXX"
                value={phone}
                onChangeText={setPhone}
            />

            <Button
                title={loading ? 'Sending OTP...' : 'Send OTP'}
                onPress={sendOTP}
            />
        </SafeAreaView>
    )
}