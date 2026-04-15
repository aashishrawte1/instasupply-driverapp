// eslint-disable-next-line import/no-unresolved
import { serve } from "https://deno.land/std/http/server.ts";

serve(async (req) => {
  try {
    const { record } = await req.json();

    const driverId = record.driver_id;

    // ✅ CORRECT ENV
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    // 🔥 FETCH DRIVER PROFILE
    const res = await fetch(
      `${supabaseUrl}/rest/v1/profiles?id=eq.${driverId}`,
      {
        headers: {
          apikey: serviceKey!,
          Authorization: `Bearer ${serviceKey}`,
        },
      }
    );

    const profiles = await res.json();
    const pushToken = profiles?.[0]?.push_token;

    console.log('Push token:', pushToken);

    if (!pushToken) {
      return new Response('No push token found', { status: 200 });
    }

    // 🔥 SEND NOTIFICATION
    const pushRes = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: pushToken,
        sound: 'default',
        title: 'New Delivery 🚚',
        body: `Order for ${record.customer_name}`,
      }),
    });

    const pushData = await pushRes.json();
    console.log('Push response:', pushData);

    return new Response('ok');
  } catch (err) {
    console.error('Function error:', err);
    return new Response('error', { status: 500 });
  }
});