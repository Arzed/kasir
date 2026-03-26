import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4"
import { JWT } from "https://esm.sh/google-auth-library@9.0.0"

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
const FIREBASE_PROJECT_ID = Deno.env.get("FIREBASE_PROJECT_ID")!
const FIREBASE_PRIVATE_KEY = Deno.env.get("FIREBASE_PRIVATE_KEY")!.replace(/\\n/g, '\n')
const FIREBASE_CLIENT_EMAIL = Deno.env.get("FIREBASE_CLIENT_EMAIL")!

// Helper to get Google OAuth2 Token for FCM v1 API
async function getAccessToken() {
  const jwtClient = new JWT({
    email: FIREBASE_CLIENT_EMAIL,
    key: FIREBASE_PRIVATE_KEY,
    scopes: ["https://www.googleapis.com/auth/firebase.messaging"],
  })

  const tokens = await jwtClient.authorize()
  return tokens.access_token
}

Deno.serve(async (req) => {
  try {
    const { record } = await req.json()
    
    // record contains the new notification entry
    const { user_id, title, body, type, data } = record

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

    // 1. Get user's FCM tokens
    const { data: tokens, error: tokensError } = await supabase
      .from('fcm_tokens')
      .select('token')
      .eq('user_id', user_id)

    if (tokensError) throw tokensError
    if (!tokens || tokens.length === 0) {
      return new Response(JSON.stringify({ message: "No tokens found for user" }), { status: 200 })
    }

    // 2. Get Access Token for FCM v1
    const accessToken = await getAccessToken()
    if (!accessToken) throw new Error("Failed to get FCM access token")

    // 3. Send notification via FCM v1 API
    const fcmUrl = `https://fcm.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/messages:send`

    const sendPromises = tokens.map(async ({ token }) => {
      const message = {
        message: {
          token: token,
          notification: {
            title: title,
            body: body,
          },
          data: {
            ...data,
            type: type,
            click_action: "/dashboard/products",
          },
          android: {
            priority: "high",
            notification: {
              sound: "default",
            },
          },
          apns: {
            payload: {
              aps: {
                sound: "default",
              },
            },
          },
        },
      }

      return fetch(fcmUrl, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(message),
      })
    })

    const results = await Promise.all(sendPromises)
    const successCount = results.filter(r => r.ok).length

    return new Response(JSON.stringify({ 
      success: true, 
      message: `Notifications sent to ${successCount}/${tokens.length} devices` 
    }), { 
      status: 200,
      headers: { "Content-Type": "application/json" }
    })

  } catch (error) {
    console.error("Error sending notification:", error)
    return new Response(JSON.stringify({ error: error.message }), { 
      status: 500,
      headers: { "Content-Type": "application/json" }
    })
  }
})
