import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { BellRing, Search } from "lucide-react"
import { Show, UserButton, SignInButton, SignUpButton } from "@clerk/nextjs"

export function Navbar() {
  return (
    <div className="flex h-16 justify-between border-b bg-white border-gray-200 p-4">
      <SidebarTrigger />
      <div className="flex items-center gap-4">
        <div className="py-0-5 flex w-full max-w-sm items-center rounded-lg border border-gray-300 bg-gray-50 px-2.5">
          <Search className="h-4 w-4 mr-2.5 text-gray-600" />
          <Input
            type="search"
            placeholder="Buscar..."
            className="w-full border-0 bg-transparent text-gray-900"
          />
        </div>

        <Button variant="outline">
          <BellRing />
        </Button>

        <Show when="signed-in">
          <UserButton />
        </Show>

        <Show when="signed-out">
          <SignInButton />
          <SignUpButton />
        </Show>
      </div>
    </div>
  )
}
