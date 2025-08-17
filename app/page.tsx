// app/page.tsx
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Title, Text, Container, Button, Group } from '@mantine/core'; // <-- Add Button and Group
import ory from '@/lib/ory';
import classes from './page.module.css';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const checkForSessionAndRedirect = async () => {
      try {
        await ory.toSession();
        router.replace('/dashboard');
      } catch {
        console.log("User is not logged in, showing homepage.");
      }
    };
    
    checkForSessionAndRedirect();
  }, [router]);

  // This content will only be seen by logged-out users.
  return (
    <Container className={classes.root}>
      <Title className={classes.title}>
        Welcome to{' '}
        <Text component="span" variant="gradient" gradient={{ from: 'blue', to: 'cyan' }}>
          Synapse
        </Text>
      </Title>
      <Text className={classes.description} mt="xl">
        Your intelligent assistant for internal documentation. Please log in to continue.
      </Text>
      
      {/* THIS IS THE MISSING PART */}
      <Group mt="xl">
        <Button component="a" href="/login" variant="default">
          Sign In
        </Button>
        <Button component="a" href="/registration">
          Sign Up
        </Button>
      </Group>
      
    </Container>
  );
}