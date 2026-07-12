import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const DEMO_ORG_ID = "00000000-0000-0000-0000-000000000001";
const DEMO_PASSWORD = "Demo1234!";

const demoUsers = [
  {
    id: "aaaaaaaa-0000-0000-0000-000000000001",
    email: "admin@nexora.com",
    fullName: "Alex Morgan",
    role: "admin",
    departmentId: "10000000-0000-0000-0000-000000000001",
    xp: 850,
    points: 320,
  },
  {
    id: "aaaaaaaa-0000-0000-0000-000000000002",
    email: "manager@nexora.com",
    fullName: "Sarah Chen",
    role: "manager",
    departmentId: "10000000-0000-0000-0000-000000000002",
    xp: 450,
    points: 180,
  },
  {
    id: "aaaaaaaa-0000-0000-0000-000000000003",
    email: "employee@nexora.com",
    fullName: "James Wilson",
    role: "employee",
    departmentId: "10000000-0000-0000-0000-000000000005",
    xp: 280,
    points: 95,
  },
];

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const results = [];

    for (const demo of demoUsers) {
      // Check if user already exists
      const { data: existingUser } = await supabaseAdmin.auth.admin.getUserById(demo.id);

      if (existingUser.user) {
        // Update password to ensure it matches
        await supabaseAdmin.auth.admin.updateUserById(demo.id, {
          password: DEMO_PASSWORD,
          email_confirm: true,
        });
        results.push({ email: demo.email, status: "updated" });
        continue;
      }

      // Create user with admin API (proper GoTrue flow)
      const { data: userData, error: createError } = await supabaseAdmin.auth.admin.createUser({
        id: demo.id,
        email: demo.email,
        password: DEMO_PASSWORD,
        email_confirm: true,
        user_metadata: {
          full_name: demo.fullName,
          role: demo.role,
        },
      });

      if (createError) {
        results.push({ email: demo.email, status: "error", error: createError.message });
        continue;
      }

      // Create profile (the trigger should handle this, but let's ensure it)
      const { error: profileError } = await supabaseAdmin
        .from("profiles")
        .upsert({
          id: demo.id,
          organization_id: DEMO_ORG_ID,
          department_id: demo.departmentId,
          full_name: demo.fullName,
          role: demo.role,
          xp_total: demo.xp,
          points_balance: demo.points,
          status: "active",
        });

      results.push({
        email: demo.email,
        status: profileError ? `user created, profile error: ${profileError.message}` : "created",
      });
    }

    return new Response(JSON.stringify({ success: true, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
