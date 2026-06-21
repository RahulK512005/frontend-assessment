const API_ROOT = 'https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api'

export async function signIn(email, password) {
  const res = await fetch(`${API_ROOT}/auth/signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  const body = await res.json()

  if (!res.ok) {
    throw new Error(body.message || 'Something went wrong')
  }

  return body.data.token
}

export async function fetchReferrals(token, { search = '', sort = 'desc' } = {}) {
  const params = new URLSearchParams()
  if (search.trim()) params.set('search', search.trim())
  if (sort) params.set('sort', sort)

  const qs = params.toString()
  const url = `${API_ROOT}/referrals${qs ? `?${qs}` : ''}`

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  })

  const body = await res.json()

  if (!res.ok) {
    const msg = body.message || body.error || 'Failed to load referrals'
    throw new Error(`${msg} (${res.status})`)
  }

  return body.data
}

export async function fetchReferralById(token, id) {
  const res = await fetch(`${API_ROOT}/referrals?id=${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!res.ok) {
    return null
  }

  const body = await res.json()
  const payload = body.data

  // single row comes back as the object itself sometimes
  if (payload && payload.id != null) {
    return payload
  }

  if (payload?.referrals?.length) {
    return payload.referrals.find((r) => String(r.id) === String(id)) || null
  }

  return null
}
