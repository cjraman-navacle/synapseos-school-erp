'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import type { VerticalMenuDataType } from '@/types/menuTypes'
import { apiClient } from '@/libs/apiClient'

export const useMenu = () => {
    const { data: session, status } = useSession()
    const [menuData, setMenuData] = useState<VerticalMenuDataType[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetchMenu = async () => {
            if (status !== 'authenticated' || !session?.user?.accessToken) {
                setLoading(false)
                return
            }

            try {
                const response = await apiClient('/auth/me/menu')
                const result = await response.json()

                if (response.ok && result.success) {
                    setMenuData(result.data)
                } else {
                    setError(result.message || 'Failed to fetch menu')
                }
            } catch (err: any) {
                setError(err.message || 'An error occurred while fetching menu')
            } finally {
                setLoading(false)
            }
        }

        fetchMenu()
    }, [session, status])

    return { menuData, loading, error }
}
