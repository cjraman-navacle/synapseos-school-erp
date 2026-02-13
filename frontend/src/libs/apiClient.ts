import { getSession, signOut } from 'next-auth/react'

/**
 * apiClient
 * 
 * A wrapper around the native fetch API that handles:
 * 1. Automatic inclusion of the Bearer access token from the NextAuth session.
 * 2. Intercepting 401 Unauthorized responses.
 * 3. Triggering a session refresh when a 401 occurs.
 * 4. Retrying the original request with the new access token.
 * 5. Redirecting to login if the refresh attempt itself fails (401 on refresh).
 */
export type ApiOptions = RequestInit & {
    service?: 'erp' | 'core'
    baseUrl?: string
}

export const apiClient = async (endpoint: string, options: ApiOptions = {}) => {
    const defaultErpUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/erp-service/api/v1'
    const defaultCoreUrl = process.env.NEXT_PUBLIC_CORE_API_URL || 'http://localhost:3005/synapseos-core/api/v1'

    let baseUrl = options.baseUrl

    if (!baseUrl) {
        baseUrl = options.service === 'core' ? defaultCoreUrl : defaultErpUrl
    }

    const url = endpoint.startsWith('http') ? endpoint : `${baseUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`
    console.log(`[apiClient] Fetching from ${options.service || 'erp'} service: ${url}`)

    // 1. Get current session
    let session: any = await getSession()

    const getHeaders = (token?: string) => {
        const headers = new Headers(options.headers)
        if (token) {
            headers.set('Authorization', `Bearer ${token}`)
        }
        if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
            headers.set('Content-Type', 'application/json')
        }
        return headers
    }

    // 2. Initial Request
    let response = await fetch(url, {
        ...options,
        headers: getHeaders(session?.user?.accessToken)
    })

    // 3. Handle 401 (possibly expired access token)
    if (response.status === 401) {
        console.log('Access token might be expired (401). Attempting to refresh session...')

        /**
         * In our NextAuth configuration (auth.ts), the session callback is reactive.
         * Calling getSession() triggers the jwt() callback, which contains our 
         * refreshAccessToken() logic if the token is expired.
         */
        session = await getSession()

        // 4. If refresh token rotation failed
        if (session?.error === 'RefreshAccessTokenError') {
            console.error('Refresh token expired or invalid. Redirecting to login.')
            signOut({ callbackUrl: '/login', redirect: true })
            return response
        }

        // 5. Retry the request with the new access token
        if (session?.user?.accessToken) {
            console.log('Session refreshed successfully. Retrying request...')
            response = await fetch(url, {
                ...options,
                headers: getHeaders(session.user.accessToken)
            })
        }
    }

    return response
}
