import { SignIn } from '@clerk/nextjs'
import React from 'react'

export default function SignInPage() {
  return (
    <div className='flex flex-col items-center justify-center gap-4'>
        <h1 className='font-semibold text-4xl'>Hola denuevo!👋</h1>
        <p className='text-xl'>Inicia sesión para continuar a tu cuenta.</p>

        <SignIn/>


    </div>
  )
}
