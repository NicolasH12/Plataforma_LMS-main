import React from 'react'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className='w-full h-screen'>
        <div className='flex h-full w-full items-center justify-center'>
            <div className='absolute top-0 left-0 h-full w-full bg-linear-to-r from-purple-300 to-purple-600 z-[-1]'/>
                {children}
        </div>
    </div>
  )
}
// 