// Third-party Imports
import CredentialProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { PrismaClient } from '@prisma/client'
import type { NextAuthOptions } from 'next-auth'
import type { Adapter } from 'next-auth/adapters'

const prisma = new PrismaClient()

import { jwtDecode } from 'jwt-decode'

export const authOptions: NextAuthOptions = {
  // adapter: PrismaAdapter(prisma) as Adapter, // Commented out Prisma since we use backend
  secret: (process.env.NEXTAUTH_SECRET?.trim()) || 'your-fallback-secret-key-for-dev',

  providers: [
    CredentialProvider({
      name: 'Credentials',
      type: 'credentials',
      credentials: {},
      async authorize(credentials: Record<string, string> | undefined) {
        if (!credentials) return null

        const { email, password, tenantId } = credentials

        try {
          const apiUrl = process.env.API_URL || 'http://localhost:3001/api/v1'

          const res = await fetch(`${apiUrl}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email,
              password,
              ...(tenantId && { tenantId })
            })
          })

          const response = await res.json()

          if (!res.ok) {
            throw new Error(response.message || 'Login failed')
          }

          const result = response.data

          if (result && result.accessToken) {
            const { user, accessToken, refreshToken } = result

            return {
              ...user,
              id: user.userId,
              accessToken,
              refreshToken,
              permissionHash: user.permissionHash
            }
          }

          return null
        } catch (e: any) {
          throw new Error(e.message)
        }
      }
    })
  ],

  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60 // 30 days
  },

  pages: {
    signIn: '/login'
  },

  callbacks: {
    async jwt({ token, user, account }: { token: any, user: any, account?: any }) {
      // Initial sign in
      if (user) {
        const decoded = jwtDecode(user.accessToken as string)
        return {
          ...token,
          id: user.id || user.userId,
          name: user.fullName || user.name,
          email: user.email,
          accessToken: user.accessToken,
          refreshToken: user.refreshToken,
          accessTokenExpires: (decoded.exp as number) * 1000,
          tenantId: user.tenantId,
          permissionHash: user.permissionHash
        }
      }

      // Return previous token if the access token has not expired yet
      // We check if it expires in the next 30 seconds to be safe
      if (Date.now() < (token.accessTokenExpires as number) - 30 * 1000) {
        return token
      }

      // Access token has expired, try to update it
      return refreshAccessToken(token)
    },
    async session({ session, token }: { session: any, token: any }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.name = token.name
        session.user.email = token.email as string
        session.user.accessToken = token.accessToken
        session.user.tenantId = token.tenantId
        session.user.permissionHash = token.permissionHash
        session.error = token.error
      }

      return session
    }
  }
}

async function refreshAccessToken(token: any) {
  try {
    const apiUrl = process.env.API_URL || 'http://localhost:3001/api/v1'

    const response = await fetch(`${apiUrl}/auth/refresh`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token.refreshToken}`,
      },
    })

    const refreshedTokens = await response.json()

    if (!response.ok) {
      throw refreshedTokens
    }

    // Backend returns data: { accessToken, refreshToken }
    const { accessToken, refreshToken } = refreshedTokens.data
    const decoded = jwtDecode(accessToken)

    return {
      ...token,
      accessToken,
      accessTokenExpires: (decoded.exp as number) * 1000,
      refreshToken: refreshToken ?? token.refreshToken, // Fallback if backend doesn't rotate refresh token
    }
  } catch (error) {
    console.error("RefreshAccessTokenError", error)

    return {
      ...token,
      error: "RefreshAccessTokenError",
    }
  }
}
