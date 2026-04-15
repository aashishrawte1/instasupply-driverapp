import { supabase } from "@/src/api/supabase";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Button, Text, TextInput } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OTPScreen() {
  const [otp, setOtp] = useState('');
  const params = useLocalSearchParams();

  // ✅ Normalize phone to string
  const phone = Array.isArray(params.phone)
    ? params.phone[0]
    : params.phone;

  const verifyOTP = async () => {
    if (!phone) {
      alert("Phone number missing");
      return;
    }

    const { data, error } = await supabase.auth.verifyOtp({
      phone: phone as string,
      token: otp,
      type: 'sms',
    });

    if (error) {
      alert(error.message);
      return;
    }

    await supabase.auth.updateUser({
      data: { phone_verified: true },
    });

    router.replace('/(main)');
  };

  return (
    <SafeAreaView style={{ flex: 1, padding: 20 }}>
      <Text>Enter OTP</Text>
      <TextInput value={otp} onChangeText={setOtp} />

      <Button title="Verify OTP" onPress={verifyOTP} />
    </SafeAreaView>
  );
}