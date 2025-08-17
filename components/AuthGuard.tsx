// components/AuthGuard.tsx
"use client";

import ory from '@/lib/ory';
import { Center, Loader } from '@mantine/core';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        // STEP 1: Log that the effect has started.
        console.log(`AuthGuard: useEffect triggered for path: ${pathname}`);

        const checkSessionAndRedirect = async () => {
            const publicPaths = ['/login', '/registration', '/setlevel', '/error'];

            if (publicPaths.includes(pathname)) {
                console.log("AuthGuard: On a public path, skipping checks.");
                setLoading(false);
                return;
            }

            try {
                // STEP 2: Log right before the API call.
                console.log("AuthGuard: Attempting to call ory.toSession()...");
                await ory.toSession();
                console.log("AuthGuard: ory.toSession() was successful. Session is valid.");

                const response = await fetch('/api/me');
                if (!response.ok) {
                    throw new Error(`Failed to fetch user data with status: ${response.status}`);
                }
                const userData = await response.json();

                console.log('AuthGuard: Received user data from backend:', userData);

                if (userData && userData.level === null) {
                    console.log("AuthGuard: User level is null. Redirecting to /setlevel.");
                    router.replace('/setlevel');
                } else {
                    console.log("AuthGuard: User level is set. Allowing access.");
                    if (pathname === '/') {
                        router.replace('/dashboard');
                    } else {
                        setLoading(false);
                    }
                }

            } catch (error) {
                // STEP 3: Log the specific error inside the catch block.
                console.error("AuthGuard: An error was caught. Full error object:", error);

                if (!publicPaths.includes(pathname) && pathname !== '/') {
                    console.log("AuthGuard: Redirecting to /login due to error on a protected path.");
                    router.replace('/login');
                } else {
                    setLoading(false);
                }
            }
        };

        checkSessionAndRedirect();
    }, [pathname, router]);

    if (loading) {
        return (
            <Center style={{ height: '100vh' }}>
                <Loader size="xl" />
            </Center>
        );
    }

    return <>{children}</>;
}