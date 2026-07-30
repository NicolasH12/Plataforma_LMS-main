import React from 'react'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className='w-full h-screen'>
        <div className='flex h-full w-full items-center justify-center'>
            <div className='absolute top-0 left-0 h-full w-full bg-linear-to-br from-green-950 via-green-900 to-green-700 z-[-1]'/>
                {children}
        </div>
    </div>
  )
}
// 