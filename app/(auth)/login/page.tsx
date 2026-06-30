import { SignIn } from '@clerk/nextjs';
import React from 'react';

export default function LoginPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <h1 className="font-semibold text-4xl">Iniciar sesión</h1>
      <p className="text-xl">Accede a tu cuenta.</p>

      <div className="w-full max-w-md">
        <SignIn path="/login" routing="path" />
      </div>
    </div>
  );
}
