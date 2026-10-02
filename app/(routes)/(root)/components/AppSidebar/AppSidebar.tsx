'use client';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { House } from 'lucide-react';
import Link from 'next/link';
import { routes, routesAdmin, routesTeacher } from './AppSidebar.data';
import Image from 'next/image';

interface AppSidebarProps {
  userRole?: 'ADMIN' | 'PROFESOR' | 'ESTUDIANTE';
}

export function AppSidebar({ userRole }: AppSidebarProps) {
  const { state } = useSidebar();
  const isTeacher = userRole === 'PROFESOR' || userRole === 'ADMIN';
  const isAdmin = userRole === 'ADMIN';

  return (
    <Sidebar collapsible="icon">
      <SidebarContent className="bg-white">
        <SidebarHeader>
          <Link href="/" className="flex flex-row items-center gap-0.5">
            <Image src="/Logo.png" alt="Academia Logo" width={35} height={35} />
            {state === 'expanded' && (
              <span className="text-xl font-semibold text-gray-900 tracking-wide">
                UCundinamarca
              </span>
            )}
          </Link>
        </SidebarHeader>
        <SidebarGroup>
          <SidebarGroupLabel>Plataforma</SidebarGroupLabel>
          <SidebarMenu>
            {routes.map((item) => (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton asChild>
                  <a href={item.href}>
                    <div className="rounded-lg bg-green-700 p-1 text-white">
                      <item.icon className="h-4 w-4" />
                    </div>
                    {state === 'expanded' && <span>{item.label}</span>}
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
          {isTeacher && (
            <SidebarMenu className="mt-4">
              <SidebarGroupLabel>Profesor</SidebarGroupLabel>
              {routesTeacher.map((item) => (
                <SidebarMenuItem key={item.label}>
                  <SidebarMenuButton asChild>
                    <a href={item.href}>
                      <div className="rounded-lg bg-green-700 p-1 text-white">
                        <item.icon className="h-4 w-4" />
                      </div>
                      {state === 'expanded' && <span>{item.label}</span>}
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          )}
          {isAdmin && (
            <SidebarMenu className="mt-4">
              <SidebarGroupLabel>Administración</SidebarGroupLabel>
              {routesAdmin.map((item) => (
                <SidebarMenuItem key={item.label}>
                  <SidebarMenuButton asChild>
                    <a href={item.href}>
                      <div className="rounded-lg bg-green-700 p-1 text-white">
                        <item.icon className="h-4 w-4" />
                      </div>
                      {state === 'expanded' && <span>{item.label}</span>}
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          )}
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
