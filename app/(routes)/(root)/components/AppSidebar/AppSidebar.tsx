"use client"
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
} from "@/components/ui/sidebar"
import { House } from "lucide-react"
import Link from "next/link"
import { use } from "react"
import { routes, routesTeacher } from "./AppSidebar.data"
import Image from "next/image"

export function AppSidebar() {
  const { state } = useSidebar()
  return (
    <Sidebar collapsible="icon">
      <SidebarContent className="bg-white">
        <SidebarHeader >
          <Link href="/" className="flex flex-row items-center">
            <Image src="/logo.png" alt="Academia Logo" width={35} height={35} />
            {state === "expanded" && (
              <span className="text-xl font-semibold text-gray-900 tracking-wide">Academia</span>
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
                    <div className="rounded-lg bg-violet-400 p-1 text-white">
                      <item.icon className="h-4 w-4" />
                    </div>
                    {state === "expanded" && <span>{item.label}</span>}
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
          <SidebarMenu className="mt-4">
            <SidebarGroupLabel>Profesor</SidebarGroupLabel>
            {routesTeacher.map((item) => (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton asChild>
                  <a href={item.href}>
                    <div className="rounded-lg bg-violet-400 p-1 text-white">
                      <item.icon className="h-4 w-4" />
                    </div>
                    {state === "expanded" && <span>{item.label}</span>}
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
