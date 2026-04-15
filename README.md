# Driver Delivery App 🚚

A React Native (Expo) delivery management app built with Supabase.

## 🚀 Features

### 🔐 Authentication
- Email/password login using Supabase Auth
- Phone OTP verification (Twilio via Supabase)
- Persistent session across app restarts

### 📦 Deliveries
- Real-time delivery list using Supabase Realtime
- Driver-specific filtering
- Clean UI with status tracking

### 🗺️ Route Optimization
- Map view with driver location + delivery stops
- Nearest-neighbor algorithm for optimized routing
- Dynamic reordering when delivery is completed
- Visual route using markers and polyline

### 🔔 Push Notifications
- Supabase Edge Function (Deno)
- Triggered via Postgres Webhook on new delivery
- Expo push notifications integration
- Handles foreground, background, and app-open navigation

---

## 🛠 Tech Stack

- React Native (Expo)
- Supabase (Auth, Postgres, Realtime, Edge Functions)
- React Navigation / Expo Router
- Expo Notifications
- React Native Maps

---

## ⚙️ Setup Instructions

### 1. Install dependencies
```bash
npm install

```

### 2. Environment variables

EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_KEY=
s_token=
SUPABASE_SERVICE_ROLE_KEY=
GOOGLE_MAP_API_KEY=
MAP_API_KEY=
SUPABASE_ANON_KEY=


### 3. Run app

``` bash
npx expo run:android
```

### 4. Supabase setup
1. Create deliveries table
2. Create profiles table (for push tokens)
3. Deploy edge function:

```bash
supabase functions deploy send-notification
```

### 5. Test notifications
Insert delivery:

```bash
insert into deliveries (driver_id, customer_name)
values ('USER_ID', 'Test Order');
```


### on emulator
```bash
follow the steps:
eas build:configure
cd android
./gradlew assembleRelease
adb devices
adb install app/build/outputs/apk/release/app-release.apk
```



## Demo Link
> 

## Github link
>

## Apk download link