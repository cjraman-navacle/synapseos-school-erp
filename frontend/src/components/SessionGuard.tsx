'use client'

import { useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'

/**
 * SessionGuard Component
 * 
 * This component monitors the NextAuth session for any errors.
 * Specifically, it handles the 'RefreshAccessTokenError' which occurs when
 * a refresh token is invalid or has expired. In such cases, it automatically
 * signs the user out and redirects them to the login page.
 */
const SessionGuard = ({ children }: { children: React.ReactNode }) => {
    const { data: session } = useSession()

    useEffect(() => {
        if (session && (session as any).error === 'RefreshAccessTokenError') {
            console.warn('Session expired or refresh token invalid. Signing out...')
            signOut({ callbackUrl: '/login', redirect: true })
        }
    }, [session])

    return <>{children}</>
}

export default SessionGuard
