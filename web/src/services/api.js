const GENERAL_ERROR = 'Serverul nu răspunde. Încearcă din nou mai târziu.'

async function request(path) {
  let response
  let body
  try {
    response = await fetch(`/api${path}`)
    body = await response.json()
  } catch {
    // No connection, or a body that is not JSON, such as the proxy's answer when the API is stopped.
    throw new Error(GENERAL_ERROR)
  }
  if (!response.ok) throw new Error(body?.error ?? GENERAL_ERROR)
  return body
}

export function getHealth() {
  return request('/health')
}
