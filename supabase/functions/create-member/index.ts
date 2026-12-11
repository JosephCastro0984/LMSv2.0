import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const allowedRoles = new Set(["Student", "Faculty", "Researcher"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error("Supabase function environment is missing required values.");
    return jsonResponse({ error: "Member registration is not configured." }, 500);
  }

  const authorization = request.headers.get("Authorization");
  if (!authorization || !/^Bearer\s+\S+$/i.test(authorization)) {
    return jsonResponse({ error: "Authentication required." }, 401);
  }
  const accessToken = authorization.replace(/^Bearer\s+/i, "");

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  try {
    const { data: authData, error: authError } = await userClient.auth.getUser(accessToken);
    if (authError || !authData.user) {
      return jsonResponse({ error: "Authentication required." }, 401);
    }

    const { data: admin, error: adminError } = await userClient
      .from("admins")
      .select("auth_user_id")
      .eq("auth_user_id", authData.user.id)
      .maybeSingle();
    if (adminError) {
      console.error("Could not verify member-registration permissions:", adminError);
      return jsonResponse({ error: "Could not verify administrator permissions." }, 500);
    }
    if (!admin) {
      return jsonResponse({ error: "Administrator access required." }, 403);
    }

    let input: Record<string, unknown>;
    try {
      const body: unknown = await request.json();
      if (!isRecord(body)) {
        return jsonResponse({ error: "Invalid request body." }, 400);
      }
      input = body;
    } catch {
      return jsonResponse({ error: "Invalid request body." }, 400);
    }

    const name = typeof input.name === "string" ? input.name.trim() : "";
    const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
    const password = typeof input.password === "string" ? input.password : "";
    const role = typeof input.role === "string" ? input.role : "";
    const department =
      role === "Student" && typeof input.department === "string"
        ? input.department.trim()
        : "";

    if (!name || name.length > 200) {
      return jsonResponse({ error: "Enter a valid member name." }, 400);
    }
    if (!/^[^\s@]+@sjp2cd\.edu\.ph$/.test(email)) {
      return jsonResponse({ error: "Use a valid @sjp2cd.edu.ph email address." }, 400);
    }
    if (password.length < 6) {
      return jsonResponse({ error: "Password must contain at least 6 characters." }, 400);
    }
    if (!allowedRoles.has(role)) {
      return jsonResponse({ error: "Select a valid member role." }, 400);
    }
    if (role === "Student" && !department) {
      return jsonResponse({ error: "Select a department for student members." }, 400);
    }

    const { data: existingMember, error: memberLookupError } = await adminClient
      .from("members")
      .select("id")
      .ilike("email", email)
      .limit(1)
      .maybeSingle();
    if (memberLookupError) {
      console.error("Could not check for an existing member:", memberLookupError);
      return jsonResponse({ error: "Could not verify member details." }, 500);
    }
    if (existingMember) {
      return jsonResponse({ error: "A member with this email already exists." }, 409);
    }

    const { data: created, error: createError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, role, department },
    });
    if (createError || !created.user) {
      const errorText = `${createError?.code || ""} ${createError?.message || ""}`.toLowerCase();
      if (errorText.includes("already") || errorText.includes("exists")) {
        return jsonResponse({ error: "A member with this email already exists." }, 409);
      }
      console.error("Could not create member auth account:", createError);
      return jsonResponse({ error: "Could not create the member account." }, 500);
    }

    const userId = created.user.id;
    const { data: member, error: profileLookupError } = await adminClient
      .from("members")
      .select("id")
      .eq("auth_user_id", userId)
      .maybeSingle();
    if (profileLookupError) {
      console.error("Could not verify the created member profile:", profileLookupError);
      const { error: cleanupError } = await adminClient.auth.admin.deleteUser(userId);
      if (cleanupError) console.error("Could not roll back the created auth user:", cleanupError);
      return jsonResponse({ error: "Could not create the member profile." }, 500);
    }

    if (!member) {
      const { error: profileInsertError } = await adminClient.from("members").insert({
        auth_user_id: userId,
        name,
        email,
        role,
        department,
        joined_date: new Date().toISOString().slice(0, 10),
      });
      if (profileInsertError) {
        console.error("Could not create the member profile:", profileInsertError);
        const { error: cleanupError } = await adminClient.auth.admin.deleteUser(userId);
        if (cleanupError) console.error("Could not roll back the created auth user:", cleanupError);
        return jsonResponse({ error: "Could not create the member profile." }, 500);
      }
    }

    return jsonResponse({ userId });
  } catch (error) {
    console.error("Unexpected create-member error:", error);
    return jsonResponse({ error: "Member registration failed." }, 500);
  }
});
