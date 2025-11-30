const BASE_URL =
  process.env.NODE_ENV === "development"
    ? "http://localhost:8000/api"
    : "https://api.khmer23shop.store/api";
function headers(json = true) {
  const h = { Accept: "application/json" };
  if (json) h["Content-Type"] = "application/json";
  const token =
    localStorage.getItem("access_token") || localStorage.getItem("token");
  if (token) h["Authorization"] = `Bearer ${token}`;
  return h;
}

async function handle(res) {
  const ct = res.headers.get("content-type") || "";
  let body = null;
  try {
    body = ct.includes("application/json")
      ? await res.json()
      : await res.text();
  } catch {}
  if (!res.ok) {
    const msg =
      (body && body.message) ||
      (body && body.error) ||
      `HTTP ${res.status}: ${
        typeof body === "string" ? body : JSON.stringify(body)
      }`;
    const err = new Error(msg);
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body;
}

export async function updateEmail(email) {
  const res = await fetch(`${BASE_URL}/profile/email`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify({ email }),
  });
  return handle(res);
}

export async function updatePassword(
  current_password,
  new_password,
  confirm_password
) {
  const res = await fetch(`${BASE_URL}/profile/password`, {
    method: "PUT",
    headers: headers(),
    body: JSON.stringify({
      current_password,
      new_password,
      new_password_confirmation: confirm_password,
    }),
  });
  return handle(res);
}

export async function toggleTwoFA(enabled) {
  const res = await fetch(`${BASE_URL}/profile/twofa/toggle`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ enabled }),
  });
  return handle(res);
}
