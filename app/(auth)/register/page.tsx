import { SignUp } from '@clerk/nextjs';
import React from 'react';

export default function RegisterPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <h1 className="font-semibold text-4xl">Regístrate</h1>
      <p className="text-xl">Crea una cuenta nueva.</p>

      <div className="w-full max-w-md">
        <SignUp path="/register" routing="path" />
      </div>
    </div>
  );
}
